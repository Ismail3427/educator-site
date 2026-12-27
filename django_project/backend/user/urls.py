from django.urls import path
from . import views

urlpatterns = [
    path("webhook/", views.receive_clerk_event)
]
