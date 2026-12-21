from django.shortcuts import render
import openai
from openai import OpenAI
from pydantic import BaseModel, Field
from django.db import transaction
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework import status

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
    data = request.data
    user_id = data.get("userId")
    user_message = data.get("message")

    if not user_id or not user_message:
        return Response({"message": "Failed - Incomplete body"})

    user = User.objects.get(userId=user_id)

    response = client.responses.parse(
        model="gpt-6-luna",
        input=[
            {
                "role": "system",
                "content": (
                    "You are a helpful study tutor. Answer normal questions in plain text. "
                    "Only call CreateFlashcards when the user asks for flashcards."
                ),
            },
            {"role": "user", "content": user_message},
        ],
        tools=TOOLS,
    )

    conversation = Conversation.objects.create(user=user)
    conversation.save()

    new_user_message = Message.objects.create(
        role="user", content=user_message, conversation=conversation
    )
    new_user_message.save()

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

    new_message = Message.objects.create(
        role="assistant", content=reply_text, conversation=conversation
    )
    new_message.save()

    return Response({"reply": reply_text, "deck": saved_deck})


@api_view(["POST"])
def continue_conversation(request):
    data = request.data
    content = data.get("content")
    user_id = data.get("userId")
    conversation_id = data.get("conversationId")

    if not content or not user_id or not conversation_id:
        return Response(
            {"message": "Failed - Incomplete body"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        user = User.objects.get(userId=user_id)
        conversation = Conversation.objects.get(id=conversation_id)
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

    new_message = Message.objects.create(
        role="user", conversation=conversation, content=content
    )
    new_message.save()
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
                    "You are a helpful study tutor. Answer normal questions in plain text. "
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

    new_response = Message.objects.create(
        role="assistant",
        content=reply_text,
        conversation=conversation,
    )
    new_response.save()

    return Response({"reply": reply_text, "deck": saved_deck})
