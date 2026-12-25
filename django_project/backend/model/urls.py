from django.urls import path
from . import views

urlpatterns = [
    path("create/", views.start_conversation_with_model),
    path("continue/", views.continue_conversation),
    path("conversation/get/", views.get_conversations_user),
    path("conversation/messages/", views.get_conversation_messages),
    path("conversation/rename/", views.rename_conversation),
    path("deck/get/", views.get_flashcard_decks_user),
    path("quiz/get/", views.get_mini_quizzes_user),
    path("guide/get/", views.get_study_guides_user),
]
