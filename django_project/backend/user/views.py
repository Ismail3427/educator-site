from django.conf import settings
import jwt
from rest_framework import serializers, status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import User


class CreateUserSerializer(serializers.Serializer):
    userId = serializers.CharField(max_length=255)
    useremail = serializers.EmailField()


@api_view(["POST"])
def create_user(request):
    jwt_secret = settings.JWT_SECRET
    if not jwt_secret or len(jwt_secret.encode("utf-8")) < 32:
        return Response(
            {"detail": "JWT_SECRET is not configured or is too short."},
            status=status.HTTP_503_SERVICE_UNAVAILABLE,
        )

    scheme, separator, token = request.headers.get(
        "Authorization", ""
    ).partition(" ")
    if scheme.lower() != "bearer" or not separator or not token:
        return Response(
            {"detail": "A bearer JWT is required."},
            status=status.HTTP_403_FORBIDDEN,
        )

    try:
        claims = jwt.decode(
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
                    "userId",
                    "useremail",
                ]
            },
        )
    except jwt.InvalidTokenError:
        return Response(
            {"detail": "Invalid or expired bearer JWT."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = CreateUserSerializer(
        data={
            "userId": claims["userId"],
            "useremail": claims["useremail"],
        }
    )
    serializer.is_valid(raise_exception=True)

    user, created = User.objects.update_or_create(
        userId=serializer.validated_data["userId"],
        defaults={"email": serializer.validated_data["useremail"]},
    )
    return Response(
        {"userId": user.userId, "useremail": user.email},
        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
    )
