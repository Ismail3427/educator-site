from django.db import models
import uuid

class User(models.Model):
  id = models.UUIDField(default=uuid.uuid4, editable=False, primary_key=True)
  userId = models.CharField(unique=True)
  email = models.CharField()
