from django.urls import path
from . import views

urlpatterns = [
    path("create/", views.start_conversation_with_model),
    path("continue/", views.continue_conversation),
]
