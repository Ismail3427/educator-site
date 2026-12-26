import os
from django.contrib.auth import get_user_model
from rest_framework.decorators import (
    api_view,
    authentication_classes,
    permission_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from svix.webhooks import Webhook, WebhookVerificationError

from .models import User

import os
from django.contrib.auth import get_user_model
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from clerk_backend_api import Clerk
from clerk_backend_api.security.types import AuthenticateRequestOptions

User = get_user_model()


class ClerkAuthentication(BaseAuthentication):
    def authenticate(self, request):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header.startswith("Bearer "):
            return None

        sdk = Clerk(bearer_auth=os.environ.get("CLERK_SECRET_KEY"))
        request_state = sdk.authenticate_request(
            request._request,
            AuthenticateRequestOptions(
                authorized_parties=[
                    "http://localhost:3000",
                    "https://educatorhackathon.vercel.app",
                ]
            ),
        )

        if not request_state.is_signed_in:
            raise AuthenticationFailed(f"Clerk auth failed: {request_state.reason}")

        clerk_user_id = request_state.payload.get("sub")
        user, _ = User.objects.get_or_create(username=clerk_user_id)

        return (user, request_state.payload)


@api_view(["POST"])
@authentication_classes([ClerkAuthentication])
@permission_classes([AllowAny])
def clerk_webhook(request):
    secret = os.environ.get("WEBHOOK_SECRET")
    payload = request._request.body
    headers = request.headers

    try:
        wh = Webhook(secret)
        evt = wh.verify(payload, headers)
    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    if not isinstance(evt, dict):
        return Response(
            {"error": "Invalid webhook payload"}, status=status.HTTP_400_BAD_REQUEST
        )

    event_type = evt.get("type")
    data = evt.get("data", {})

    clerk_user_id = data.get("id")

    if event_type == "user.created" and clerk_user_id:
        email_addresses = data.get("email_addresses", [])
        primary_email_id = data.get("primary_email_address_id")
        email = next(
            (
                e["email_address"]
                for e in email_addresses
                if e.get("id") == primary_email_id
            ),
            email_addresses[0]["email_address"] if email_addresses else "",
        )

        user = User.objects.create(userId=clerk_user_id, email=email)
        user.save()
    elif event_type == "user.deleted" and clerk_user_id:
        user = User.objects.get(userId=clerk_user_id)
        user.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
