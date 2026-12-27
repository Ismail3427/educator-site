import json
import os
from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from django.test import TestCase
from django.test import override_settings
import jwt
from rest_framework.test import APIClient

from .models import User


@override_settings(JWT_SECRET="test-jwt-secret-with-at-least-32-bytes")
class CreateUserTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.set_token()

    def set_token(
        self,
        user_id="auth-user-1",
        user_email="student@example.com",
        signing_secret="test-jwt-secret-with-at-least-32-bytes",
    ):
        now = datetime.now(timezone.utc)
        token = jwt.encode(
            {
                "userId": user_id,
                "useremail": user_email,
                "iss": "educator-site",
                "aud": "django-user-api",
                "iat": now,
                "exp": now + timedelta(minutes=2),
            },
            signing_secret,
            algorithm="HS256",
        )
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_create_user_saves_better_auth_identity(self):
        response = self.client.post("/user/create/")

        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            User.objects.filter(
                userId="auth-user-1", email="student@example.com"
            ).exists()
        )

    def test_create_user_updates_existing_identity(self):
        User.objects.create(userId="auth-user-1", email="old@example.com")
        self.set_token(user_email="new@example.com")

        response = self.client.post("/user/create/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(User.objects.count(), 1)
        self.assertEqual(
            User.objects.get(userId="auth-user-1").email,
            "new@example.com",
        )

    def test_create_user_rejects_invalid_email(self):
        self.set_token(user_email="invalid")
        response = self.client.post("/user/create/")

        self.assertEqual(response.status_code, 400)
        self.assertFalse(User.objects.exists())

    def test_create_user_rejects_invalid_jwt(self):
        self.client.credentials(HTTP_AUTHORIZATION="Bearer invalid")
        response = self.client.post("/user/create/")

        self.assertEqual(response.status_code, 403)
        self.assertFalse(User.objects.exists())

    def test_create_user_rejects_jwt_signed_with_another_secret(self):
        self.set_token(signing_secret="different-secret-with-at-least-32-bytes")
        response = self.client.post("/user/create/")

        self.assertEqual(response.status_code, 403)
        self.assertFalse(User.objects.exists())


class ClerkWebhookTests(TestCase):
    forward_secret = "test-internal-webhook-forward-secret"

    def setUp(self):
        self.client = APIClient()
        self.env_patcher = patch.dict(
            os.environ, {"DJANGO_WEBHOOK_FORWARD_SECRET": self.forward_secret}
        )
        self.env_patcher.start()
        self.addCleanup(self.env_patcher.stop)

    def post_forwarded_raw_payload(self, raw_payload, forward_secret=None):
        return self.client.post(
            "/user/webhook/",
            data=raw_payload,
            content_type="application/json",
            HTTP_AUTHORIZATION=(
                f"Bearer {forward_secret or self.forward_secret}"
            ),
        )

    def post_forwarded_payload(self, payload):
        raw_payload = json.dumps(payload, separators=(",", ":"))
        return self.post_forwarded_raw_payload(raw_payload)

    def test_authenticated_user_created_event_is_parsed_and_saved(self):
        response = self.post_forwarded_payload(
            {
                "type": "user.created",
                "data": {
                    "id": "clerk_user_123",
                    "email_addresses": [
                        {
                            "id": "email_123",
                            "email_address": "student@example.com",
                        }
                    ],
                    "primary_email_address_id": "email_123",
                },
            }
        )

        self.assertEqual(response.status_code, 204)
        self.assertTrue(
            User.objects.filter(
                userId="clerk_user_123", email="student@example.com"
            ).exists()
        )

    def test_replayed_user_created_event_is_idempotent(self):
        event = {
            "type": "user.created",
            "data": {
                "id": "clerk_user_123",
                "email_addresses": [
                    {"id": "email_123", "email_address": "student@example.com"}
                ],
                "primary_email_address_id": "email_123",
            },
        }

        self.assertEqual(self.post_forwarded_payload(event).status_code, 204)
        self.assertEqual(self.post_forwarded_payload(event).status_code, 204)
        self.assertEqual(User.objects.filter(userId="clerk_user_123").count(), 1)

    def test_user_updated_event_saves_the_new_primary_email(self):
        User.objects.create(userId="clerk_user_123", email="old@example.com")

        response = self.post_forwarded_payload(
            {
                "type": "user.updated",
                "data": {
                    "id": "clerk_user_123",
                    "email_addresses": [
                        {"id": "email_old", "email_address": "old@example.com"},
                        {"id": "email_new", "email_address": "new@example.com"},
                    ],
                    "primary_email_address_id": "email_new",
                },
            }
        )

        self.assertEqual(response.status_code, 204)
        self.assertEqual(
            User.objects.get(userId="clerk_user_123").email,
            "new@example.com",
        )

    def test_malformed_forwarded_payload_is_rejected(self):
        for raw_payload in ("[]", "{"):
            with self.subTest(raw_payload=raw_payload):
                response = self.post_forwarded_raw_payload(raw_payload)
                self.assertEqual(response.status_code, 400)

    def test_missing_or_invalid_forward_authorization_is_rejected(self):
        response = self.client.post(
            "/user/webhook/",
            data="{}",
            content_type="application/json",
        )
        self.assertEqual(response.status_code, 401)

        response = self.post_forwarded_raw_payload("{}", "wrong-secret")
        self.assertEqual(response.status_code, 401)
        self.assertFalse(User.objects.exists())

    def test_missing_forward_secret_is_reported(self):
        with patch.dict(os.environ, {"DJANGO_WEBHOOK_FORWARD_SECRET": ""}):
            response = self.post_forwarded_payload(
                {"type": "user.deleted", "data": {"id": "clerk_user_123"}}
            )

        self.assertEqual(response.status_code, 503)
