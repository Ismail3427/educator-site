from datetime import datetime, timedelta, timezone
import base64
import io
import json
import tempfile
import uuid
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

import jwt
from PIL import Image
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from user.models import User

from .models import (
    Answer,
    Conversation,
    Deck,
    Flashcard,
    Message,
    Question,
    Quiz,
    StudyGuide,
)
from .views import (
    AnswerSchema,
    CreateFlashcards,
    CreateQuiz,
    CreateStudyGuide,
    FlashcardSchema,
    QuestionSchema,
    save_quiz_to_db,
    save_study_guide_to_db,
)


JWT_SECRET = "test-jwt-secret-with-at-least-32-bytes"


@override_settings(JWT_SECRET=JWT_SECRET)
class ConversationViewTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(
            userId="test-user",
            email="test@example.com",
        )
        self.conversation = Conversation.objects.create(user=self.user)

    def set_token(self, user_id, conversation_id=None):
        now = datetime.now(timezone.utc)
        claims = {
            "userId": user_id,
            "iss": "educator-site",
            "aud": "django-user-api",
            "iat": now,
            "exp": now + timedelta(minutes=2),
        }
        if conversation_id is not None:
            claims["conversationId"] = str(conversation_id)
        token = jwt.encode(claims, JWT_SECRET, algorithm="HS256")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return f"Bearer {token}"

    def create_assistant_message(self, conversation=None):
        return Message.objects.create(
            role="assistant",
            content="Generated study material",
            conversation=conversation or self.conversation,
        )

    def test_save_quiz_creates_questions_before_linked_answers(self):
        quiz_data = CreateQuiz(
            topic="Basic science",
            questions=[
                QuestionSchema(question="What is H2O?"),
                QuestionSchema(question="What powers plants?"),
            ],
            answers=[
                AnswerSchema(
                    answer="Water",
                    correct=True,
                    question=QuestionSchema(question="What is H2O?"),
                ),
                AnswerSchema(
                    answer="Sunlight",
                    correct=True,
                    question=QuestionSchema(question="What powers plants?"),
                ),
                AnswerSchema(
                    answer="Stone",
                    correct=False,
                    question=QuestionSchema(question="What is H2O?"),
                ),
            ],
        )

        message = self.create_assistant_message()
        result = save_quiz_to_db(self.user, message, quiz_data)

        quiz = Quiz.objects.get(pk=result["quiz_id"])
        questions = {
            question.question: question for question in quiz.question_set.all()
        }
        json.dumps(result)
        self.assertEqual(len(result["questions"]), 2)
        self.assertEqual(quiz.user_id, self.user.id)
        self.assertEqual(quiz.message_id, message.id)
        self.assertCountEqual(
            Answer.objects.filter(question__quiz=quiz).values_list(
                "question__question", "answer", "correct"
            ),
            [
                ("What is H2O?", "Water", True),
                ("What is H2O?", "Stone", False),
                ("What powers plants?", "Sunlight", True),
            ],
        )
        self.assertEqual(len(questions), 2)
        self.assertTrue(all(answer["question"] for answer in result["answers"]))

    def test_save_quiz_rejects_answers_for_unknown_questions(self):
        quiz_data = CreateQuiz(
            topic="Basic science",
            questions=[QuestionSchema(question="Known question")],
            answers=[
                AnswerSchema(
                    answer="Answer",
                    correct=True,
                    question=QuestionSchema(question="Unknown question"),
                )
            ],
        )

        with self.assertRaisesRegex(ValueError, "undefined question"):
            save_quiz_to_db(self.user, self.create_assistant_message(), quiz_data)

        self.assertFalse(Quiz.objects.exists())
        self.assertFalse(Question.objects.exists())
        self.assertFalse(Answer.objects.exists())

    def test_save_study_guide_persists_and_returns_json_safe_data(self):
        study_guide_data = CreateStudyGuide(
            topic="Cell biology",
            description="A short guide to cells and their parts.",
            guide="# Cells\n\nCells are the basic units of life.",
        )

        message = self.create_assistant_message()
        result = save_study_guide_to_db(study_guide_data, message, self.user)

        self.assertEqual(
            result,
            {
                "id": result["id"],
                "topic": "Cell biology",
                "description": "A short guide to cells and their parts.",
                "guide": "# Cells\n\nCells are the basic units of life.",
            },
        )
        json.dumps(result)
        self.assertEqual(
            StudyGuide.objects.get(id=result["id"]).message_id,
            message.id,
        )

    def test_get_study_guides_requires_jwt_user_id(self):
        self.client.credentials()

        response = self.client.post("/model/guide/get/")

        self.assertEqual(response.status_code, 403)

    def test_get_study_guides_returns_only_the_jwt_users_guides(self):
        guide = StudyGuide.objects.create(
            user=self.user,
            message=self.create_assistant_message(),
            topic="Cell biology",
            description="A guide to cells.",
            guide="# Cells\n\nCells are the basic units of life.",
        )
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        other_conversation = Conversation.objects.create(user=other_user)
        StudyGuide.objects.create(
            user=other_user,
            message=self.create_assistant_message(other_conversation),
            topic="Private guide",
            description="Other user's guide.",
            guide="# Private",
        )
        self.set_token(self.user.userId)

        response = self.client.post("/model/guide/get/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "guides": [
                    {
                        "id": str(guide.id),
                        "topic": "Cell biology",
                        "description": "A guide to cells.",
                        "guide": "# Cells\n\nCells are the basic units of life.",
                    }
                ]
            },
        )

    @patch("model.views.client")
    def test_create_conversation_gets_user_id_from_jwt(self, mock_client):
        mock_response = Mock()
        mock_response.output_text = "Here is an answer."
        mock_response.output = []
        mock_client.responses.parse.return_value = mock_response
        self.set_token(self.user.userId)
        response = self.client.post(
            "/model/create/",
            {"message": "Start a new chat", "userId": "untrusted-user"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["reply"], "Here is an answer.")
        self.assertEqual(
            response.json()["assistantMessage"],
            {"role": "assistant", "content": "Here is an answer."},
        )
        conversation = Conversation.objects.get(
            id=response.json()["conversationId"]
        )
        self.assertEqual(conversation.user_id, self.user.id)
        self.assertEqual(
            list(
                Message.objects.filter(conversation=conversation)
                .order_by("created_at", "id")
                .values_list("role", "content")
            ),
            [
                ("user", "Start a new chat"),
                ("assistant", "Here is an answer."),
            ],
        )

    @patch("model.views.client")
    def test_create_conversation_returns_flashcards_on_assistant_message(
        self,
        mock_client,
    ):
        create_response = Mock(
            output_text="",
            output=[
                SimpleNamespace(
                    type="function_call",
                    name="CreateFlashcards",
                    parsed_arguments=CreateFlashcards(
                        topic="Cell biology",
                        cards=[
                            FlashcardSchema(
                                front="What is a cell?",
                                back="The basic unit of life.",
                            )
                        ],
                    ),
                )
            ],
        )
        name_response = Mock(output_text="", output=[])
        mock_client.responses.parse.side_effect = [create_response, name_response]
        self.set_token(self.user.userId)

        response = self.client.post(
            "/model/create/",
            {"message": "Make cell biology flashcards"},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        assistant_message_data = response.json()["assistantMessage"]
        self.assertEqual(assistant_message_data["role"], "assistant")
        self.assertEqual(
            assistant_message_data["content"],
            "I created 1 flashcards on Cell biology!",
        )
        self.assertEqual(
            assistant_message_data["deck"]["topic"],
            "Cell biology",
        )
        assistant_message = Message.objects.get(
            role="assistant",
            conversation_id=response.json()["conversationId"],
        )
        deck = Deck.objects.get(message=assistant_message)
        self.assertEqual(assistant_message_data["deck"]["deck_id"], str(deck.id))

    def test_create_conversation_requires_jwt_user_id(self):
        self.client.credentials()
        response = self.client.post(
            "/model/create/",
            {"message": "Start a new chat", "userId": self.user.userId},
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertEqual(Conversation.objects.count(), 1)

    @patch("model.views.client")
    def test_continue_conversation_uses_jwt_ids_not_body_ids(self, mock_client):
        mock_response = Mock()
        mock_response.output_text = "Here is the follow-up."
        mock_response.output = []
        mock_client.responses.parse.return_value = mock_response
        self.set_token(
            self.user.userId,
            self.conversation.id,
        )
        response = self.client.post(
            "/model/continue/",
            {
                "content": "Continue this",
                "userId": "untrusted-user",
                "conversationId": "not-a-uuid",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["reply"], "Here is the follow-up.")
        self.assertEqual(
            list(
                Message.objects.filter(conversation=self.conversation)
                .order_by("created_at", "id")
                .values_list("role", "content")
            ),
            [("user", "Continue this"), ("assistant", "Here is the follow-up.")],
        )

    @patch("model.views.client")
    def test_continue_conversation_saves_and_sends_optimized_image(self, mock_client):
        mock_response = Mock()
        mock_response.output_text = "This diagram shows a cell."
        mock_response.output = []
        mock_client.responses.parse.return_value = mock_response
        image_bytes = io.BytesIO()
        Image.new("RGB", (1800, 1200), "blue").save(image_bytes, format="PNG")
        self.set_token(self.user.userId, self.conversation.id)

        with tempfile.TemporaryDirectory() as media_root, override_settings(
            MEDIA_ROOT=media_root,
        ):
            response = self.client.post(
                "/model/continue/",
                {
                    "content": "What is in this diagram?",
                    "image": SimpleUploadedFile(
                        "diagram.png",
                        image_bytes.getvalue(),
                        content_type="image/png",
                    ),
                },
                format="multipart",
            )

            self.assertEqual(response.status_code, 200)
            self.assertTrue(
                response.json()["imageUrl"].startswith("http://testserver/media/")
            )
            user_message = Message.objects.get(
                role="user",
                conversation=self.conversation,
            )
            saved_filename = Path(user_message.image.name).name
            self.assertEqual(Path(saved_filename).suffix, ".png")
            self.assertEqual(uuid.UUID(Path(saved_filename).stem).version, 4)
            input_message = mock_client.responses.parse.call_args.kwargs["input"][1]
            self.assertEqual(input_message["role"], "user")
            self.assertEqual(
                input_message["content"][0]["text"],
                "What is in this diagram?",
            )
            self.assertEqual(
                [part["type"] for part in input_message["content"]],
                ["input_text", "input_image"],
            )
            self.assertEqual(input_message["content"][1]["type"], "input_image")
            optimized_image_data = input_message["content"][1]["image_url"].split(
                ",", 1
            )[1]
            optimized_image = Image.open(
                io.BytesIO(base64.b64decode(optimized_image_data))
            )
            self.assertEqual(optimized_image.format, "JPEG")
            self.assertLessEqual(max(optimized_image.size), 1024)

            history = self.client.post("/model/conversation/messages/")

        self.assertEqual(history.status_code, 200)
        self.assertIn("imageUrl", history.json()["messages"][0])

    def test_continue_conversation_rejects_non_image_upload(self):
        self.set_token(self.user.userId, self.conversation.id)
        response = self.client.post(
            "/model/continue/",
            {
                "content": "What is this?",
                "image": SimpleUploadedFile(
                    "not-an-image.txt",
                    b"not an image",
                    content_type="text/plain",
                ),
            },
            format="multipart",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(
            Message.objects.filter(conversation=self.conversation).exists()
        )

    def test_continue_conversation_requires_both_jwt_ids(self):
        self.set_token(self.user.userId)
        response = self.client.post(
            "/model/continue/",
            {"content": "Continue this"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(
            Message.objects.filter(conversation=self.conversation).exists()
        )

    def test_continue_conversation_rejects_jwt_for_another_user(self):
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        self.set_token(other_user.userId, self.conversation.id)
        response = self.client.post(
            "/model/continue/",
            {"content": "Continue this"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(
            Message.objects.filter(conversation=self.conversation).exists()
        )

    def test_get_conversations_requires_jwt_user_id(self):
        self.client.credentials()
        response = self.client.post("/model/conversation/get/")

        self.assertEqual(response.status_code, 403)

    def test_get_conversations_returns_only_conversations_for_jwt_user(self):
        second_conversation = Conversation.objects.create(
            user=self.user,
            name="Second conversation",
        )
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        Conversation.objects.create(user=other_user, name="Private conversation")
        Message.objects.create(
            role="user",
            content="First question",
            conversation=self.conversation,
        )
        Message.objects.create(
            role="user",
            content="Second question",
            conversation=second_conversation,
        )
        self.set_token(self.user.userId)

        response = self.client.post("/model/conversation/get/")

        self.assertEqual(response.status_code, 200)
        self.assertCountEqual(
            response.json()["conversations"],
            [
                {
                    "id": str(self.conversation.id),
                    "name": self.conversation.name,
                    "preview": "First question",
                },
                {
                    "id": str(second_conversation.id),
                    "name": "Second conversation",
                    "preview": "Second question",
                },
            ],
        )

    def test_get_conversations_returns_not_found_for_unknown_jwt_user(self):
        self.set_token("missing-user")
        response = self.client.post("/model/conversation/get/")

        self.assertEqual(response.status_code, 404)

    def test_get_conversation_messages_requires_both_jwt_ids(self):
        self.set_token(self.user.userId)
        response = self.client.post("/model/conversation/messages/")

        self.assertEqual(response.status_code, 403)

    def test_get_conversation_messages_uses_jwt_ids_and_returns_history(self):
        first_message = Message.objects.create(
            role="user",
            content="First question",
            conversation=self.conversation,
        )
        second_message = Message.objects.create(
            role="assistant",
            content="First answer",
            conversation=self.conversation,
        )
        deck = Deck.objects.create(
            message=second_message,
            topic="Cell biology",
            user=self.user,
        )
        card = Flashcard.objects.create(
            deck=deck,
            front="What is a cell?",
            back="The basic unit of life.",
        )
        quiz = Quiz.objects.create(
            message=second_message,
            user=self.user,
            topic="Cell biology",
        )
        question = Question.objects.create(quiz=quiz, question="What is a cell?")
        answer = Answer.objects.create(
            question=question,
            answer="The basic unit of life.",
            correct=True,
        )
        guide = StudyGuide.objects.create(
            message=second_message,
            user=self.user,
            topic="Cell biology",
            description="Cell basics",
            guide="# Cell biology",
        )
        start = datetime.now(timezone.utc)
        Message.objects.filter(id=first_message.id).update(
            created_at=start - timedelta(seconds=1)
        )
        Message.objects.filter(id=second_message.id).update(created_at=start)
        another_conversation = Conversation.objects.create(user=self.user)
        Message.objects.create(
            role="user",
            content="Not part of this history",
            conversation=another_conversation,
        )
        self.set_token(self.user.userId, self.conversation.id)

        response = self.client.post(
            "/model/conversation/messages/",
            {"conversationId": str(another_conversation.id)},
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        response_messages = response.json()["messages"]
        self.assertEqual(
            response.json()["conversationId"],
            str(self.conversation.id),
        )
        self.assertEqual(response_messages[0], {"role": "user", "content": "First question"})
        self.assertEqual(
            response_messages[1],
            {
                "role": "assistant",
                "content": "First answer",
                "deck": {
                    "deck_id": str(deck.id),
                    "topic": "Cell biology",
                    "cards": [
                        {
                            "id": str(card.id),
                            "front": "What is a cell?",
                            "back": "The basic unit of life.",
                        }
                    ],
                },
                "quiz": {
                    "id": str(quiz.id),
                    "topic": "Cell biology",
                    "questions": [
                        {
                            "id": str(question.id),
                            "question": "What is a cell?",
                            "answers": [
                                {
                                    "id": str(answer.id),
                                    "answer": "The basic unit of life.",
                                    "correct": True,
                                }
                            ],
                        }
                    ],
                },
                "guide": {
                    "id": str(guide.id),
                    "topic": "Cell biology",
                    "description": "Cell basics",
                    "guide": "# Cell biology",
                },
            },
        )

    def test_get_conversation_messages_rejects_another_users_conversation(self):
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        other_conversation = Conversation.objects.create(user=other_user)
        self.set_token(self.user.userId, other_conversation.id)

        response = self.client.post("/model/conversation/messages/")

        self.assertEqual(response.status_code, 404)

    def test_get_flashcard_decks_requires_jwt_user_id(self):
        self.client.credentials()
        response = self.client.post("/model/deck/get/")

        self.assertEqual(response.status_code, 403)

    def test_get_flashcard_decks_returns_only_decks_for_jwt_user(self):
        deck = Deck.objects.create(
            topic="Biology",
            user=self.user,
            message=self.create_assistant_message(),
        )
        first_card = Flashcard.objects.create(
            deck=deck,
            front="What is a cell?",
            back="The basic unit of life.",
        )
        second_card = Flashcard.objects.create(
            deck=deck,
            front="What is DNA?",
            back="A molecule carrying genetic information.",
        )
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        other_conversation = Conversation.objects.create(user=other_user)
        other_deck = Deck.objects.create(
            topic="Private deck",
            user=other_user,
            message=self.create_assistant_message(other_conversation),
        )
        Flashcard.objects.create(
            deck=other_deck,
            front="Private question",
            back="Private answer",
        )
        self.set_token(self.user.userId)

        response = self.client.post("/model/deck/get/")

        self.assertEqual(response.status_code, 200)
        response_decks = response.json()["decks"]
        self.assertEqual(len(response_decks), 1)
        self.assertEqual(
            (response_decks[0]["deck_id"], response_decks[0]["topic"]),
            (str(deck.id), "Biology"),
        )
        self.assertCountEqual(
            response_decks[0]["cards"],
            [
                {
                    "id": str(first_card.id),
                    "front": "What is a cell?",
                    "back": "The basic unit of life.",
                },
                {
                    "id": str(second_card.id),
                    "front": "What is DNA?",
                    "back": "A molecule carrying genetic information.",
                },
            ],
        )

    def test_get_flashcard_decks_returns_not_found_for_unknown_jwt_user(self):
        self.set_token("missing-user")
        response = self.client.post("/model/deck/get/")

        self.assertEqual(response.status_code, 404)

    def test_get_mini_quizzes_requires_jwt_user_id(self):
        self.client.credentials()
        response = self.client.post("/model/quiz/get/")

        self.assertEqual(response.status_code, 403)

    def test_get_mini_quizzes_returns_only_the_current_users_quizzes(self):
        quiz = Quiz.objects.create(
            user=self.user,
            message=self.create_assistant_message(),
            topic="Basic science",
        )
        question = Question.objects.create(
            quiz=quiz,
            question="What is H2O?",
        )
        correct_answer = Answer.objects.create(
            question=question,
            answer="Water",
            correct=True,
        )
        incorrect_answer = Answer.objects.create(
            question=question,
            answer="Oxygen",
            correct=False,
        )
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        other_conversation = Conversation.objects.create(user=other_user)
        other_quiz = Quiz.objects.create(
            user=other_user,
            message=self.create_assistant_message(other_conversation),
            topic="Private quiz",
        )
        Question.objects.create(quiz=other_quiz, question="Private question")
        self.set_token(self.user.userId)

        response = self.client.post("/model/quiz/get/")

        self.assertEqual(response.status_code, 200)
        response_quizzes = response.json()["quizzes"]
        self.assertEqual(len(response_quizzes), 1)
        self.assertEqual(
            (response_quizzes[0]["id"], response_quizzes[0]["topic"]),
            (str(quiz.id), "Basic science"),
        )
        self.assertEqual(
            response_quizzes[0]["questions"],
            [{"id": str(question.id), "question": "What is H2O?"}],
        )
        self.assertCountEqual(
            response_quizzes[0]["answers"],
            [
                {
                    "id": str(correct_answer.id),
                    "answer": "Water",
                    "question": str(question.id),
                    "correct": True,
                },
                {
                    "id": str(incorrect_answer.id),
                    "answer": "Oxygen",
                    "question": str(question.id),
                    "correct": False,
                },
            ],
        )

    def test_get_mini_quizzes_returns_not_found_for_unknown_jwt_user(self):
        self.set_token("missing-user")
        response = self.client.post("/model/quiz/get/")

        self.assertEqual(response.status_code, 404)

    def test_rename_conversation_requires_both_jwt_ids(self):
        self.set_token(self.user.userId)
        response = self.client.post(
            "/model/conversation/rename/",
            {"name": "Biology"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        self.conversation.refresh_from_db()
        self.assertEqual(self.conversation.name, "New Conversation")

    def test_rename_conversation_uses_jwt_ids_and_trims_name(self):
        self.set_token(self.user.userId, self.conversation.id)
        response = self.client.post(
            "/model/conversation/rename/",
            {
                "name": "  Biology review  ",
                "userId": "untrusted-user",
                "conversationId": "not-a-uuid",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {
                "conversationId": str(self.conversation.id),
                "name": "Biology review",
            },
        )
        self.conversation.refresh_from_db()
        self.assertEqual(self.conversation.name, "Biology review")

    def test_rename_conversation_rejects_conversation_owned_by_another_user(self):
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )
        other_conversation = Conversation.objects.create(
            user=other_user,
            name="Other user's conversation",
        )
        self.set_token(self.user.userId, other_conversation.id)
        response = self.client.post(
            "/model/conversation/rename/",
            {"name": "Hijacked name"},
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        other_conversation.refresh_from_db()
        self.assertEqual(other_conversation.name, "Other user's conversation")

    def test_rename_conversation_rejects_blank_and_long_names(self):
        self.set_token(self.user.userId, self.conversation.id)

        for name in ("   ", "a" * 121):
            with self.subTest(name_length=len(name)):
                response = self.client.post(
                    "/model/conversation/rename/",
                    {"name": name},
                    format="json",
                )
                self.assertEqual(response.status_code, 400)
