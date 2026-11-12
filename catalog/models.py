from django.db import models

from django.urls import (
    reverse,
)  # Used in get_absolute_url() to get URL for specified ID

from django.db.models import UniqueConstraint  # Constrains fields to unique values
from django.db.models.functions import Lower  # Returns lower cased value of field

# f26prep06 mdnfork part 8 https://cs-347-f26.github.io/mdn-content/en-us/docs/learn_web_development/extensions/server-side/django/authentication/#example_%E2%80%94_listing_the_current_users_books
from django.conf import settings
from datetime import date


class Genre(models.Model):
    """Model representing a book genre."""

    name = models.CharField(
        max_length=200,
        unique=True,
        help_text="Enter a book genre (e.g. Science Fiction, French Poetry etc.)",
    )

    def __str__(self):
        """String for representing the Model object."""
        return self.name

    def get_absolute_url(self):
        """Returns the url to access a particular genre instance."""
        return reverse("genre-detail", args=[str(self.id)])

    class Meta:
        constraints = [
            UniqueConstraint(
                Lower("name"),
                name="genre_name_case_insensitive_unique",
                violation_error_message="Genre already exists (case insensitive match)",
            ),
        ]


class BookAuthor(models.Model):
    """Model representing a book-author relationship."""

    book = models.ForeignKey("Book", on_delete=models.CASCADE)
    author = models.ForeignKey("Author", on_delete=models.CASCADE)
    author_order = models.PositiveIntegerField(
        help_text="Order of the author in the book's author list (1 for first author, 2 for second author, etc.)"
    )

    class Meta:
        unique_together = ("book", "author")

    def __str__(self):
        """String for representing the Model object."""
        return f"{self.book.title} by {self.author.last_name}, {self.author.first_name}"


class Book(models.Model):
    """Model representing a book (but not a specific copy of a book)."""

    title = models.CharField(max_length=200)
    # Foreign Key used because book can only have one author, but authors can have multiple books.
    # Author as a string rather than object because it hasn't been declared yet in file.
    authors = models.ManyToManyField(
        "Author",
        through=BookAuthor,
        help_text="Select the author(s) of this book",
        related_name="books",
    )
    summary = models.TextField(
        max_length=1000, help_text="Enter a brief description of the book"
    )
    isbn = models.CharField(
        "ISBN",
        max_length=13,
        unique=True,
        help_text='13 Character <a href="https://www.isbn-international.org/content/what-isbn'
        '">ISBN number</a>',
    )

    # ManyToManyField used because genre can contain many books. Books can cover many genres.
    # Genre class has already been defined so we can specify the object above.
    genre = models.ManyToManyField(Genre, help_text="Select a genre for this book")

    # it looks like different translations end up with different ISBNs, and since we store ISBN in the Book, it's where I'm putting language
    # i'm not creating a convenient way to see all the languages a book's available in, but since they'll have the same author, it shouldn't be too hard to find them
    language = models.ForeignKey(
        "Language",
        on_delete=models.SET_NULL,
        null=True,
        help_text="Select a language for this book",
    )

    # i'm adding a field for the translator since we're supporting language anyway
    translator = models.ForeignKey(
        "Author",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="translated_books",
        help_text="Select a translator for this book (if applicable)",
    )

    def __str__(self):
        """String for representing the Model object."""
        return self.title

    def get_absolute_url(self):
        """Returns the URL to access a detail record for this book."""
        return reverse("book-detail", args=[str(self.id)])

    # Prep02
    def display_genre(self):
        """Create a string for the Genre. This is required to display genre in Admin."""
        return ", ".join(genre.name for genre in self.genre.all()[:3])

    display_genre.short_description = "Genre"

    def ordered_authors(self):
        """Return this book's authors as a list, sorted by BookAuthor.author_order."""
        return [
            ba.author
            for ba in self.bookauthor_set.select_related("author").order_by(
                "author_order"
            )
        ]

    def display_authors(self):
        """Create a string for the Authors. This is required to display authors in Admin."""
        return "; ".join(str(author) for author in self.ordered_authors())

    display_authors.short_description = "Authors"


import uuid  # Required for unique book instances


class BookInstance(models.Model):
    """Model representing a specific copy of a book (i.e. that can be borrowed from the library)."""

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        help_text="Unique ID for this particular book across whole library",
    )
    book = models.ForeignKey("Book", on_delete=models.RESTRICT, null=True)
    imprint = models.CharField(max_length=200)
    due_back = models.DateField(null=True, blank=True)
    borrower = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )

    @property
    def is_overdue(self):
        """Determines if the book is overdue based on due date and current date."""
        return bool(self.due_back and date.today() > self.due_back)

    LOAN_STATUS = (
        ("m", "Maintenance"),
        ("o", "On loan"),
        ("a", "Available"),
        ("r", "Reserved"),
    )

    status = models.CharField(
        max_length=1,
        choices=LOAN_STATUS,
        blank=True,
        default="m",
        help_text="Book availability",
    )

    class Meta:
        ordering = ["due_back"]
        permissions = (("can_mark_returned", "Set book as returned"),)

    def __str__(self):
        """String for representing the Model object."""
        return f"{self.id} ({self.book.title})"


class Author(models.Model):
    """Model representing an author."""

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    date_of_birth = models.DateField(null=True, blank=True)
    date_of_death = models.DateField("Died", null=True, blank=True)

    class Meta:
        ordering = ["last_name", "first_name"]

    def get_absolute_url(self):
        """Returns the URL to access a particular author instance."""
        return reverse("author-detail", args=[str(self.id)])

    def __str__(self):
        """String for representing the Model object."""
        return f"{self.last_name}, {self.first_name}"


class Language(models.Model):
    """Model representing a Language (e.g. English, French, Japanese, etc.)"""

    name = models.CharField(
        max_length=200,
        unique=True,
        help_text="Enter the book's natural language (e.g. English, Español, Français, 日本語 etc.)",
    )

    en_name = models.CharField(
        max_length=200,
        unique=True,
        help_text="Enter the book's natural language in English (e.g. English, French, Japanese etc.)",
        blank=True,
        null=True,
    )

    # ISO 639 language code (set 1)
    #  see https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes
    lang_code = models.CharField(
        max_length=2,
        unique=True,
        help_text="Enter the book's language code (e.g. en, fr, ja etc.)",
        blank=True,
        null=True,
    )

    def __str__(self):
        """String for representing the Model object."""
        return self.name

    def get_absolute_url(self):
        """Returns the url to access a particular language instance."""
        return reverse("language-detail", args=[str(self.id)])

    class Meta:
        constraints = [
            UniqueConstraint(
                Lower("name"),
                name="language_name_case_insensitive_unique",
                violation_error_message="Language already exists (case insensitive match)",
            ),
        ]


class UserProfile(models.Model):
    """Library-specific information about a user, in addition to Django's User model."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    library_card_number = models.CharField(
        max_length=20,
        blank=True,
        help_text="The number printed on the member's library card",
    )
    max_loans = models.PositiveSmallIntegerField(
        default=5, help_text="How many books this member may borrow at once"
    )
    display_name = models.CharField(max_length=50, blank=True)
    bio = models.TextField(blank=True)

    def __str__(self):
        """String for representing the Model object."""
        return f"Profile for {self.user}"
