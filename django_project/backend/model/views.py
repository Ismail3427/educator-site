import base64
import io
import uuid
import warnings
from pathlib import Path
from typing import Any

import jwt
import openai
from openai import OpenAI
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field
from django.conf import settings
from django.core.files.base import File
from django.db import transaction
from django.db.models import OuterRef, Subquery
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import serializers, status

from .models import (
    Deck,
    Flashcard,
    Conversation,
    Message,
    Quiz,
    Question,
    Answer,
    StudyGuide,
)
from user.models import User

client = OpenAI()
MAX_IMAGE_SIZE = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 40_000_000
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "WEBP"}


class CreateConversationName(BaseModel):
    """Call this to name the current conversation with the user"""

    name: str = Field(
        description="A good name for the current conversation with the user"
    )


class CreateStudyGuide(BaseModel):
    """Call this tool ONLY when the user asks to generate, create, or make a study guide"""

    topic: str = Field("The subject that the study guide will cover")
    description: str = Field("A breif description of what the study guide is about")
    guide: str = Field("The full study guide, detailed, and in markdown format")


class FlashcardSchema(BaseModel):
    front: str = Field(description="Question or prompt on the front of the card.")
    back: str = Field(description="Concise answer on the back of the card.")


class CreateFlashcards(BaseModel):
    """Call this tool ONLY when the user asks to generate, create, or make flashcards."""

    topic: str = Field(description="The subject or title of the flashcard deck.")
    cards: list[FlashcardSchema]


class QuestionSchema(BaseModel):
    question: str = Field(description="The question that is being asked")


class AnswerSchema(BaseModel):
    answer: str = Field(
        description="The answer to a question; Can be correct or incorrect"
    )
    correct: bool = Field(
        description="Whether this is the correct answer to a question"
    )
    question: QuestionSchema = Field(description="Which question does this belong to")


class CreateQuiz(BaseModel):
    """Call this tool ONLY when the user asks to generate, create, ask, or make a quiz or mini quiz"""

    topic: str = Field("The subject of the quiz or what it is asking")
    questions: list[QuestionSchema] = Field("There should be multiple questions")
    answers: list[AnswerSchema] = Field("Each question should have multiple answers")


TOOLS = [
    openai.pydantic_function_tool(CreateFlashcards),
    openai.pydantic_function_tool(CreateQuiz),
    openai.pydantic_function_tool(CreateConversationName),
    openai.pydantic_function_tool(CreateStudyGuide),
]


class CreateConversationSerializer(serializers.Serializer):
    userId = serializers.CharField(max_length=255)
    message = serializers.CharField(allow_blank=False, trim_whitespace=True)


class ContinueConversationSerializer(serializers.Serializer):
    userId = serializers.CharField(max_length=255)
    conversationId = serializers.UUIDField()
    content = serializers.CharField(allow_blank=False, trim_whitespace=True)


class RenameConversationSerializer(serializers.Serializer):
    conversationId = serializers.UUIDField()
    name = serializers.CharField(
        max_length=120,
        allow_blank=False,
        trim_whitespace=True,
    )


class ConversationHistorySerializer(serializers.Serializer):
    conversationId = serializers.UUIDField()


def _image_data_url(image_file: File) -> str:
    if image_file.size > MAX_IMAGE_SIZE:
        raise ValueError("Image must be no larger than 10 MB.")

    try:
        image_file.seek(0)
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(image_file) as image:
                if image.format not in ALLOWED_IMAGE_FORMATS:
                    raise ValueError("Upload a JPEG, PNG, or WebP image.")
                if image.width * image.height > MAX_IMAGE_PIXELS:
                    raise ValueError("Image dimensions are too large.")
                image.verify()

        image_file.seek(0)
        with Image.open(image_file) as image:
            image = ImageOps.exif_transpose(image)
            image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
            if image.mode in {"RGBA", "LA"} or "transparency" in image.info:
                rgba_image = image.convert("RGBA")
                flattened = Image.new("RGB", rgba_image.size, "white")
                flattened.paste(rgba_image, mask=rgba_image.getchannel("A"))
                image = flattened
            else:
                image = image.convert("RGB")

            output = io.BytesIO()
            image.save(output, format="JPEG", quality=80, optimize=True)
    except (Image.DecompressionBombError, Image.DecompressionBombWarning,
            UnidentifiedImageError, OSError) as error:
        raise ValueError("Upload a valid JPEG, PNG, or WebP image.") from error
    finally:
        image_file.seek(0)

    encoded_image = base64.b64encode(output.getvalue()).decode("ascii")
    return f"data:image/jpeg;base64,{encoded_image}"


def _message_for_openai(
    message: Message,
    current_image_data_url: str | None = None,
) -> dict[str, Any]:
    if not message.image:
        return {"role": message.role, "content": message.content}

    if current_image_data_url is None:
        with message.image.open("rb") as image_file:
            current_image_data_url = _image_data_url(image_file)

    return {
        "role": message.role,
        "content": [
            {"type": "input_text", "text": message.content},
            {"type": "input_image", "image_url": current_image_data_url},
        ],
    }


def _get_jwt_claims(request, required_claims: list[str]) -> dict[str, Any] | Response:
    jwt_secret = settings.JWT_SECRET
    if not jwt_secret or len(jwt_secret.encode("utf-8")) < 32:
        return Response(
            {"message": "JWT_SECRET is not configured or is too short."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    scheme, separator, token = request.headers.get("Authorization", "").partition(" ")
    if scheme.lower() != "bearer" or not separator or not token:
        return Response(
            {"message": "A bearer JWT is required."},
            status=status.HTTP_403_FORBIDDEN,
        )

    try:
        return jwt.decode(
            token,
            jwt_secret,
            algorithms=["HS256"],
            issuer="educator-site",
            audience="django-user-api",
            options={
                "require": [
                    "aud",
                    "exp",
                    "iat",
                    "iss",
                    *required_claims,
                ]
            },
        )
    except jwt.InvalidTokenError:
        return Response(
            {"message": "Invalid or expired bearer JWT."},
            status=status.HTTP_403_FORBIDDEN,
        )
    except jwt.InvalidSignatureError:
        return Response(
            {"message": "Invalid signature of jwt"},
            status=status.HTTP_403_FORBIDDEN,
        )


@transaction.atomic
def save_study_guide_to_db(
    study_data: CreateStudyGuide, message: Message, user: User
) -> dict:
    study_guide = StudyGuide.objects.create(
        guide=study_data.guide,
        user=user,
        topic=study_data.topic,
        description=study_data.description,
        message=message,
    )
    return {
        "id": str(study_guide.id),
        "topic": study_guide.topic,
        "description": study_guide.description,
        "guide": study_guide.guide,
    }


@transaction.atomic
def save_new_name(
    name_data: CreateConversationName, conversation: Conversation
) -> dict:
    conversation.name = name_data.name
    conversation.save()
    return conversation


@transaction.atomic
def save_quiz_to_db(
    user: User, message: Message, quiz_data: CreateQuiz
) -> dict:
    quiz = Quiz.objects.create(user=user, message=message, topic=quiz_data.topic)

    questions = [
        Question(quiz=quiz, question=question.question)
        for question in quiz_data.questions
    ]
    created_questions = Question.objects.bulk_create(questions)
    questions_by_text = {question.question: question for question in created_questions}

    answers = []
    for answer_data in quiz_data.answers:
        question_text = answer_data.question.question
        question = questions_by_text.get(question_text)
        if question is None:
            raise ValueError(
                f"Quiz answer references an undefined question: {question_text}"
            )

        answers.append(
            Answer(
                answer=answer_data.answer,
                correct=answer_data.correct,
                question=question,
            )
        )

    created_answers = Answer.objects.bulk_create(answers)

    return {
        "quiz_id": str(quiz.id),
        "topic": quiz.topic,
        "questions": [
            {"id": str(question.id), "question": question.question}
            for question in created_questions
        ],
        "answers": [
            {
                "id": str(answer.id),
                "answer": answer.answer,
                "question": str(answer.question_id),
                "correct": answer.correct,
            }
            for answer in created_answers
        ],
    }


@transaction.atomic
def save_flashcards_to_db(
    user: User, message: Message, deck_data: CreateFlashcards
) -> dict:
    deck = Deck.objects.create(topic=deck_data.topic, user=user, message=message)

    cards = [
        Flashcard(deck=deck, front=card.front, back=card.back)
        for card in deck_data.cards
    ]

    created_cards = Flashcard.objects.bulk_create(cards)

    return {
        "deck_id": deck.id,
        "topic": deck.topic,
        "cards": [
            {"id": c.id, "front": c.front, "back": c.back} for c in created_cards
        ],
    }


def _serialize_message(message: Message, request=None) -> dict[str, Any]:
    serialized = {"role": message.role, "content": message.content}
    if message.image and request is not None:
        serialized["imageUrl"] = request.build_absolute_uri(message.image.url)

    deck = next(iter(message.decks.all()), None)
    if deck is not None:
        serialized["deck"] = {
            "deck_id": str(deck.id),
            "topic": deck.topic,
            "cards": [
                {
                    "id": str(card.id),
                    "front": card.front,
                    "back": card.back,
                }
                for card in deck.flashcard_set.all()
            ],
        }

    quiz = next(iter(message.quizzes.all()), None)
    if quiz is not None:
        serialized["quiz"] = {
            "id": str(quiz.id),
            "topic": quiz.topic,
            "questions": [
                {
                    "id": str(question.id),
                    "question": question.question,
                    "answers": [
                        {
                            "id": str(answer.id),
                            "answer": answer.answer,
                            "correct": answer.correct,
                        }
                        for answer in question.answer_set.all()
                    ],
                }
                for question in quiz.question_set.all()
            ],
        }

    study_guide = next(iter(message.study_guides.all()), None)
    if study_guide is not None:
        serialized["guide"] = {
            "id": str(study_guide.id),
            "topic": study_guide.topic,
            "description": study_guide.description,
            "guide": study_guide.guide,
        }

    return serialized


@api_view(["POST"])
def start_conversation_with_model(request):
    claims = _get_jwt_claims(request, ["userId"])
    if isinstance(claims, Response):
        return claims

    serializer = CreateConversationSerializer(
        data={"userId": claims.get("userId"), "message": request.data.get("message")}
    )
    serializer.is_valid(raise_exception=True)

    try:
        user = User.objects.get(userId=serializer.validated_data["userId"])
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    response = client.responses.parse(
        model="gpt-6-luna",
        input=[
            {
                "role": "system",
                "content": (
                    "You are called Educator, a helpful study tutor. Answer normal questions using clear Markdown. "
                    "If the user is asking for help to study, or asking a problem on a specific subject, try not to give away an answer immediately. Have the user think through the problem."
                    "Only call CreateFlashcards when the user asks for flashcards."
                    "Only call CreateQuiz when the user asks for a quiz."
                ),
            },
            {"role": "user", "content": serializer.validated_data["message"]},
        ],
        tools=TOOLS,
    )

    conversation = Conversation.objects.create(user=user)
    Message.objects.create(
        role="user",
        content=serializer.validated_data["message"],
        conversation=conversation,
    )

    new_name_response = client.responses.parse(
        model="gpt-6-luna",
        input=[
            {
                "role": "system",
                "content": (
                    "You are called Educator, a helpful study tutor. Answer normal questions using clear Markdown. "
                    "If the user is asking for help to study, or asking a problem on a specific subject, try not to give away an answer immediately. Have the user think through the problem."
                    "Only call CreateFlashcards when the user asks for flashcards."
                    "Only call CreateQuiz when the user asks for a quiz."
                ),
            },
            {"role": "user", "content": serializer.validated_data["message"]},
            {
                "role": "system",
                "content": (
                    """Create a name for the current conversation your having with the user using CreateConversationName"""
                ),
            },
        ],
        tools=TOOLS,
    )

    saved_deck = None
    saved_quiz = None
    new_name = None
    saved_guide = None
    reply_text = response.output_text or ""
    assistant_message = Message.objects.create(
        role="assistant",
        content=reply_text,
        conversation=conversation,
    )

    for item in response.output:
        if item.type == "function_call" and item.name == "CreateFlashcards":
            saved_deck = save_flashcards_to_db(
                user, assistant_message, item.parsed_arguments
            )
        if item.type == "function_call" and item.name == "CreateQuiz":
            saved_quiz = save_quiz_to_db(user, assistant_message, item.parsed_arguments)
        if item.type == "function_call" and item.name == "CreateStudyGuide":
            saved_guide = save_study_guide_to_db(
                item.parsed_arguments, assistant_message, user
            )

    for item in new_name_response.output:
        if item.type == "function_call" and item.name == "CreateConversationName":
            save_new_name(item.parsed_arguments, conversation)

    if not reply_text and saved_deck:
        reply_text = (
            f"I created {len(saved_deck['cards'])} flashcards on {saved_deck['topic']}!"
        )

    if not reply_text and saved_quiz:
        reply_text = f"I created a quiz with {len(saved_quiz['questions'])} questions on {saved_quiz['topic']}!"

    if not reply_text and saved_guide:
        reply_text = f"I created a study guide on {saved_guide['topic']} for you!"

    assistant_message.content = reply_text
    assistant_message.save(update_fields=["content"])

    return Response(
        {
            "reply": reply_text,
            "deck": saved_deck,
            "quiz": saved_quiz,
            "guide": saved_guide,
            "conversationId": str(conversation.id),
            "assistantMessage": _serialize_message(assistant_message, request),
        }
    )


@api_view(["POST"])
def continue_conversation(request):
    claims = _get_jwt_claims(request, ["userId", "conversationId"])
    if isinstance(claims, Response):
        return claims

    serializer = ContinueConversationSerializer(
        data={
            "userId": claims.get("userId"),
            "conversationId": claims.get("conversationId"),
            "content": request.data.get("content"),
        }
    )
    serializer.is_valid(raise_exception=True)
    uploaded_image = request.FILES.get("image")
    image_data_url = None
    if uploaded_image:
        try:
            image_data_url = _image_data_url(uploaded_image)
            extension = Path(uploaded_image.name).suffix.lower()
            uploaded_image.name = f"{uuid.uuid4()}{extension}"
        except ValueError as error:
            return Response(
                {"message": str(error)},
                status=status.HTTP_400_BAD_REQUEST,
            )

    try:
        user = User.objects.get(userId=serializer.validated_data["userId"])
        conversation = Conversation.objects.get(
            id=serializer.validated_data["conversationId"]
        )
    except (User.DoesNotExist, Conversation.DoesNotExist):
        return Response(
            {"message": "Conversation or user not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    if conversation.user_id != user.id:
        return Response(
            {"message": "unauthenticated"},
            status=status.HTTP_403_FORBIDDEN,
        )

    user_message = Message.objects.create(
        role="user",
        conversation=conversation,
        content=serializer.validated_data["content"],
        image=uploaded_image,
    )
    messages = Message.objects.filter(conversation=conversation).order_by(
        "created_at", "id"
    )

    filtered_messages = [
        _message_for_openai(
            msg,
            image_data_url if msg.id == user_message.id else None,
        )
        for msg in messages
    ]

    response = client.responses.parse(
        model="gpt-6-luna",
        input=[
            {
                "role": "system",
                "content": (
                    "You are called Educator, a helpful study tutor. Answer normal questions using clear Markdown. "
                    "If the user is asking for help to study, or asking a problem on a specific subject, try not to give away an answer immediately. Have the user think through the problem."
                    "Only call CreateFlashcards when the user asks for flashcards."
                    "Only call CreateQuiz when the user asks for a quiz."
                ),
            }
        ]
        + filtered_messages,
        tools=TOOLS,
    )
    reply_text = response.output_text or ""
    assistant_message = Message.objects.create(
        role="assistant",
        content=reply_text,
        conversation=conversation,
    )

    saved_deck = None
    saved_quiz = None
    saved_guide = None

    for item in response.output:
        if item.type == "function_call" and item.name == "CreateFlashcards":
            saved_deck = save_flashcards_to_db(
                user, assistant_message, item.parsed_arguments
            )
        if item.type == "function_call" and item.name == "CreateQuiz":
            saved_quiz = save_quiz_to_db(user, assistant_message, item.parsed_arguments)
        if item.type == "function_call" and item.name == "CreateStudyGuide":
            saved_guide = save_study_guide_to_db(
                item.parsed_arguments, assistant_message, user
            )

    if not reply_text and saved_deck:
        reply_text = (
            f"I created {len(saved_deck['cards'])} flashcards on {saved_deck['topic']}!"
        )

    if not reply_text and saved_quiz:
        reply_text = f"I created a quiz with {len(saved_quiz['questions'])} questions on {saved_quiz['topic']}!"

    if not reply_text and saved_guide:
        reply_text = f"I created a study guide on {saved_guide['topic']} for you!"

    assistant_message.content = reply_text
    assistant_message.save(update_fields=["content"])

    return Response(
        {
            "reply": reply_text,
            "deck": saved_deck,
            "quiz": saved_quiz,
            "guide": saved_guide,
            **(
                {"imageUrl": request.build_absolute_uri(user_message.image.url)}
                if user_message.image
                else {}
            ),
            "assistantMessage": _serialize_message(assistant_message, request),
        }
    )


@api_view(["POST"])
def get_conversations_user(request):
    claims = _get_jwt_claims(request, ["userId"])
    if isinstance(claims, Response):
        return claims

    user_id = claims.get("userId")
    try:
        user = User.objects.get(userId=user_id)
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    conversations = Conversation.objects.filter(user=user).order_by("-created_at")

    return Response(
        {
            "conversations": [
                {
                    "id": str(conversation.id),
                    "name": conversation.name,
                }
                for conversation in conversations
            ]
        }
    )


@api_view(["POST"])
def get_conversation_messages(request):
    claims = _get_jwt_claims(request, ["userId", "conversationId"])
    if isinstance(claims, Response):
        return claims

    serializer = ConversationHistorySerializer(
        data={"conversationId": claims.get("conversationId")}
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(userId=claims.get("userId"))
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        conversation = Conversation.objects.get(
            id=serializer.validated_data["conversationId"],
            user=user,
        )
    except Conversation.DoesNotExist:
        return Response(
            {"message": "Conversation not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    messages = Message.objects.filter(
        conversation=conversation,
        role__in=["user", "assistant"],
    ).order_by("created_at", "id").prefetch_related(
        "decks__flashcard_set",
        "quizzes__question_set__answer_set",
        "study_guides",
    )
    return Response(
        {
            "conversationId": str(conversation.id),
            "messages": [_serialize_message(message, request) for message in messages],
        }
    )


@api_view(["POST"])
def get_flashcard_decks_user(request):
    claims = _get_jwt_claims(request, ["userId"])
    if isinstance(claims, Response):
        return claims

    try:
        user = User.objects.get(userId=claims.get("userId"))
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    decks = Deck.objects.filter(user=user).order_by("-created_at")
    return Response(
        {
            "decks": [
                {
                    "deck_id": str(deck.id),
                    "topic": deck.topic,
                    "cards": [
                        {
                            "id": str(card.id),
                            "front": card.front,
                            "back": card.back,
                        }
                        for card in deck.flashcard_set.all()
                    ],
                }
                for deck in decks
            ]
        }
    )


@api_view(["POST"])
def get_mini_quizzes_user(request):
    claims = _get_jwt_claims(request, ["userId"])
    if isinstance(claims, Response):
        return claims

    try:
        user = User.objects.get(userId=claims.get("userId"))
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    quizzes = Quiz.objects.filter(user=user).order_by("-created_at")
    return Response(
        {
            "quizzes": [
                {
                    "id": str(quiz.id),
                    "topic": quiz.topic,
                    "questions": [
                        {
                            "id": str(question.id),
                            "question": question.question,
                        }
                        for question in quiz.question_set.all()
                    ],
                    "answers": [
                        {
                            "id": str(answer.id),
                            "answer": answer.answer,
                            "question": str(answer.question_id),
                            "correct": answer.correct,
                        }
                        for question in quiz.question_set.all()
                        for answer in question.answer_set.all()
                    ],
                }
                for quiz in quizzes
            ]
        }
    )


@api_view(["POST"])
def get_study_guides_user(request):
    claims = _get_jwt_claims(request, ["userId"])
    if isinstance(claims, Response):
        return claims

    try:
        user = User.objects.get(userId=claims.get("userId"))
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    guides = StudyGuide.objects.filter(user=user).order_by("-created_at")
    return Response(
        {
            "guides": [
                {
                    "id": str(guide.id),
                    "topic": guide.topic,
                    "description": guide.description,
                    "guide": guide.guide,
                }
                for guide in guides
            ]
        }
    )


@api_view(["POST"])
def rename_conversation(request):
    claims = _get_jwt_claims(request, ["userId", "conversationId"])
    if isinstance(claims, Response):
        return claims

    serializer = RenameConversationSerializer(
        data={
            "conversationId": claims.get("conversationId"),
            "name": request.data.get("name"),
        }
    )
    if not serializer.is_valid():
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(userId=claims.get("userId"))
    except User.DoesNotExist:
        return Response(
            {"message": "User not found"},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        conversation = Conversation.objects.get(
            id=serializer.validated_data["conversationId"],
            user=user,
        )
    except Conversation.DoesNotExist:
        return Response(
            {"message": "Conversation not found or does not belong to user"},
            status=status.HTTP_403_FORBIDDEN,
        )

    conversation.name = serializer.validated_data["name"]
    conversation.save(update_fields=["name"])
    return Response(
        {
            "conversationId": str(conversation.id),
            "name": conversation.name,
        }
    )
