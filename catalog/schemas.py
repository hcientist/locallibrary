# catalog/schemas.py
from django.contrib.auth.models import User
from ninja import ModelSchema, Schema

from .models import UserProfile


class ProfileOut(ModelSchema):
    class Meta:
        model = UserProfile
        fields = ["display_name", "bio", "library_card_number", "max_loans"]


class MeOut(ModelSchema):
    profile: ProfileOut

    class Meta:
        model = User
        fields = ["id", "username", "email"]


class ProfileIn(Schema):
    display_name: str
    bio: str = ""
