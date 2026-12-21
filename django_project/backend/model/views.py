from django.shortcuts import render
import openai
from openai import OpenAI
from pydantic import BaseModel, Field
from django.db import transaction
from rest_framework.response import Response
from rest_framework.decorators import api_view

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
