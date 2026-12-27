from django.db import models
import uuid
from user import models as user_models


class Conversation(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    name = models.CharField(default="New Conversation")
    user = models.ForeignKey(to=user_models.User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)


class Message(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    role = models.CharField()
    content = models.CharField()
    image = models.ImageField(upload_to="message-images/", blank=True, null=True)
    conversation = models.ForeignKey(to=Conversation, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)


class Deck(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    message = models.ForeignKey(
        to=Message,
        on_delete=models.CASCADE,
        related_name="decks",
    )
    topic = models.CharField()
    user = models.ForeignKey(to=user_models.User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)


class Flashcard(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    front = models.CharField()
    back = models.CharField()
    deck = models.ForeignKey(to=Deck, on_delete=models.CASCADE)


class Quiz(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    user = models.ForeignKey(to=user_models.User, on_delete=models.CASCADE)
    topic = models.CharField()
    message = models.ForeignKey(
        to=Message,
        on_delete=models.CASCADE,
        related_name="quizzes",
    )
    created_at = models.DateTimeField(auto_now_add=True)


class Question(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    question = models.CharField()
    quiz = models.ForeignKey(to=Quiz, on_delete=models.CASCADE)


class Answer(models.Model):
    id = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False)
    answer = models.CharField()
    question = models.ForeignKey(to=Question, on_delete=models.CASCADE)
    correct = models.BooleanField()


class StudyGuide(models.Model):
    id = models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True)
    guide = models.CharField()
    topic = models.CharField()
    description = models.CharField(default="", blank=True)
    user = models.ForeignKey(to=user_models.User, on_delete=models.CASCADE)
    message = models.ForeignKey(
        to=Message,
        on_delete=models.CASCADE,
        related_name="study_guides",
    )
    created_at = models.DateTimeField(auto_now_add=True)
