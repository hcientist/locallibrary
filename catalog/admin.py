from django.contrib import admin

from .models import Author, Genre, Book, BookAuthor, BookInstance, Language

# admin.site.register(Book, save_as=True)
# admin.site.register(Author, save_as=True)
admin.site.register(BookAuthor, save_as=True)
admin.site.register(Genre, save_as=True)
# admin.site.register(BookInstance)
admin.site.register(Language, save_as=True)

# Inline
class BooksInline(admin.TabularInline):
    model = Book
    extra = 0

    # because I added translator to book and had it reference authors, i got the following error which told me also to add the line below to resolve it.
    # ERRORS:
    # <class 'catalog.admin.BooksInline'>: (admin.E202) 'catalog.Book' has more than one ForeignKey to 'catalog.Author'. You must specify a 'fk_name' attribute.
    # fk_name = 'author'

# Define the admin class
class AuthorAdmin(admin.ModelAdmin):
    # optionally enable "save as new", by uncommenting line below
    save_as = True
    list_display = ('last_name', 'first_name', 'date_of_birth', 'date_of_death')
    fields = ['first_name', 'last_name', ('date_of_birth', 'date_of_death')]
    inlines = [BooksInline]

# Register the admin class with the associated model
admin.site.register(Author, AuthorAdmin)

# Inline
class BooksInstanceInline(admin.TabularInline):
    model = BookInstance
    extra = 0

# Register the Admin classes for Book using the decorator
@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'display_genre')
    inlines = [BooksInstanceInline]

# Register the Admin classes for BookInstance using the decorator
@admin.register(BookInstance)
class BookInstanceAdmin(admin.ModelAdmin):
    list_display = ('id', 'book', 'status', 'due_back')
    list_filter = ('status', 'due_back')
    fieldsets = (
        (None, {
            'fields': ('book', 'imprint', 'id')
        }),
        ('Availability', {
            'fields': ('status', 'due_back')
        }),
    )
