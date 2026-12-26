import json
import logging
import os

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

logger = logging.getLogger(__name__)


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def clerk_webhook(request):
    secret = os.environ.get("WEBHOOK_SECRET", "").strip()
    if not secret:
        return Response(
            {"error": "Webhook secret is not configured"},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    payload = request.body
    headers = dict(request.headers)

    try:
        Webhook(secret).verify(payload, headers)
    except WebhookVerificationError as error:
        logger.warning("Clerk webhook signature verification failed: %s", error)
        return Response(
            {"error": "Invalid webhook signature"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        evt = json.loads(payload)
    except (json.JSONDecodeError, UnicodeDecodeError):
        return Response(
            {"error": "Invalid webhook payload"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if (
        not isinstance(evt, dict)
        or not isinstance(evt.get("type"), str)
        or not isinstance(evt.get("data"), dict)
    ):
        return Response(
            {"error": "Invalid webhook payload"}, status=status.HTTP_400_BAD_REQUEST
        )

    event_type = evt.get("type")
    data = evt["data"]
    clerk_user_id = data.get("id")

    if event_type in ("user.created", "user.updated"):
        if not isinstance(clerk_user_id, str) or not clerk_user_id:
            return Response(
                {"error": "Invalid webhook payload"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email_addresses = data.get("email_addresses", [])
        if not isinstance(email_addresses, list):
            return Response(
                {"error": "Invalid webhook payload"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        primary_email_id = data.get("primary_email_address_id")
        email = ""
        for address in email_addresses:
            if not isinstance(address, dict):
                continue
            candidate = address.get("email_address")
            if not isinstance(candidate, str):
                continue
            if not email:
                email = candidate
            if address.get("id") == primary_email_id:
                email = candidate
                break

        User.objects.update_or_create(
            userId=clerk_user_id,
            defaults={"email": email},
        )
    elif event_type == "user.deleted":
        if not isinstance(clerk_user_id, str) or not clerk_user_id:
            return Response(
                {"error": "Invalid webhook payload"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        User.objects.filter(userId=clerk_user_id).delete()

    return Response(status=status.HTTP_204_NO_CONTENT)
