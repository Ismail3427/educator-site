from datetime import datetime, timedelta, timezone

import jwt
from django.test import TestCase
from django.test import override_settings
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
