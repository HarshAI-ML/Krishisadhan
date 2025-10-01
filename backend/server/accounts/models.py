from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
import re
from django.db import models

def validate_mobile(value: str) -> None:
    if not re.match(r'^[0-9]{10}$', value):
        raise ValidationError("Mobile number must be exactly 10 digits.")


# class CustomUser(models.Model):
#     first_name = models.CharField(max_length=100)
#     last_name = models.CharField(max_length=100)
#     mobile = models.CharField(max_length=10, unique=True, validators=[validate_mobile])
#     username = models.CharField(max_length=150, unique=True)
#     email = models.EmailField(unique=True)
#     password = models.CharField(max_length=128)
#     created_at = models.DateTimeField(auto_now_add=True)

#     def __str__(self) -> str:
#         return self.username

# from django.db import models
class CustomUser(AbstractUser):   # inherits username, first_name, last_name, email, password...
    mobile = models.CharField(
        max_length=10,
        unique=True,
        validators=[validate_mobile],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.username   # already exists in AbstractUser
# Create your models here.
