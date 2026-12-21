from unittest.mock import Mock, patch

from django.test import TestCase
from rest_framework.test import APIClient

from .models import Conversation, Message
from user.models import User


class ContinueConversationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create(
            userId="test-user",
            email="test@example.com",
        )
        self.conversation = Conversation.objects.create(user=self.user)

    @patch("model.views.client")
    def test_continue_conversation_passes_history_to_model(self, mock_client):
        mock_response = Mock()
        mock_response.output_text = "Here is the answer."
        mock_response.output = []
        mock_client.responses.parse.return_value = mock_response

        response = self.client.post(
            "/model/continue/",
            {
                "userId": self.user.userId,
                "conversationId": str(self.conversation.id),
                "content": "Continue this",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["reply"], "Here is the answer.")

        messages = list(
            Message.objects.filter(conversation=self.conversation).order_by(
                "created_at", "id"
            )
        )
        self.assertEqual([message.role for message in messages], ["user", "assistant"])

        input_messages = mock_client.responses.parse.call_args.kwargs["input"]
        self.assertEqual(input_messages[-1], {"role": "user", "content": "Continue this"})

    def test_continue_conversation_rejects_wrong_user(self):
        other_user = User.objects.create(
            userId="other-user",
            email="other@example.com",
        )

        response = self.client.post(
            "/model/continue/",
            {
                "userId": other_user.userId,
                "conversationId": str(self.conversation.id),
                "content": "Continue this",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 403)
        self.assertFalse(
            Message.objects.filter(conversation=self.conversation).exists()
        )
