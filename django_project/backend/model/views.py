from typing import Any

import jwt
import openai
from openai import OpenAI
from pydantic import BaseModel, Field
from django.conf import settings
from django.db import transaction
from django.db.models import OuterRef, Subquery
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import serializers, status

from .models import Deck, Flashcard, Conversation, Message
from user.models import User

client = OpenAI()


class FlashcardSchema(BaseModel):
    front: str = Field(description="Question or prompt on the front of the card.")
    back: str = Field(description="Concise answer on the back of the card.")


class CreateFlashcards(BaseModel):
    """Call this tool ONLY when the user asks to generate, create, or make flashcards."""

    topic: str = Field(description="The subject or title of the flashcard deck.")
    cards: list[FlashcardSchema]


TOOLS = [openai.pydantic_function_tool(CreateFlashcards)]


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


@transaction.atomic
def save_flashcards_to_db(
    user: User, conversation: Conversation, deck_data: CreateFlashcards
) -> dict:
    deck = Deck.objects.create(
        topic=deck_data.topic, user=user, conversation=conversation
    )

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
                    "You are a helpful study tutor. Answer normal questions using clear Markdown. "
                    "Only call CreateFlashcards when the user asks for flashcards."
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

    saved_deck = None

    for item in response.output:
        if item.type == "function_call" and item.name == "CreateFlashcards":
            saved_deck = save_flashcards_to_db(
                user, conversation, item.parsed_arguments
            )

    reply_text = response.output_text

    if not reply_text and saved_deck:
        reply_text = (
            f"I created {len(saved_deck['cards'])} flashcards on {saved_deck['topic']}!"
        )

    Message.objects.create(
        role="assistant",
        content=reply_text,
        conversation=conversation,
    )

    return Response(
        {
            "reply": reply_text,
            "deck": saved_deck,
            "conversationId": str(conversation.id),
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

    Message.objects.create(
        role="user",
        conversation=conversation,
        content=serializer.validated_data["content"],
    )
    messages = Message.objects.filter(conversation=conversation).order_by(
        "created_at", "id"
    )

    filtered_messages = [{"role": msg.role, "content": msg.content} for msg in messages]

    response = client.responses.parse(
        model="gpt-6-luna",
        input=[
            {
                "role": "system",
                "content": (
                    "You are a helpful study tutor. Answer normal questions using clear Markdown. "
                    "Only call CreateFlashcards when the user asks for flashcards."
                ),
            }
        ]
        + filtered_messages,
        tools=TOOLS,
    )
    reply_text = response.output_text

    saved_deck = None

    for item in response.output:
        if item.type == "function_call" and item.name == "CreateFlashcards":
            saved_deck = save_flashcards_to_db(
                user, conversation, item.parsed_arguments
            )

    if not reply_text and saved_deck:
        reply_text = (
            f"I created {len(saved_deck['cards'])} flashcards on {saved_deck['topic']}!"
        )

    Message.objects.create(
        role="assistant",
        content=reply_text,
        conversation=conversation,
    )

    return Response({"reply": reply_text, "deck": saved_deck})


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

    latest_user_message = Message.objects.filter(
        conversation_id=OuterRef("pk"),
        role="user",
    ).order_by("-created_at", "-id")
    conversations = Conversation.objects.filter(user=user).annotate(
        preview=Subquery(latest_user_message.values("content")[:1])
    )

    return Response(
        {
            "conversations": [
                {
                    "id": str(conversation.id),
                    "name": conversation.name,
                    "preview": (conversation.preview or "")[:160],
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
    ).order_by("created_at", "id")
    return Response(
        {
            "conversationId": str(conversation.id),
            "messages": [
                {"role": message.role, "content": message.content}
                for message in messages
            ],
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

    decks = Deck.objects.filter(user=user).prefetch_related("flashcard_set")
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
