from django.contrib import admin

from .models import Author, Genre, Book, BookInstance, Language

# admin.site.register(Book, save_as=True)
# admin.site.register(Author, save_as=True)
admin.site.register(Genre, save_as=True)
# admin.site.register(BookInstance)
admin.site.register(Language, save_as=True)

# Define the admin class
class AuthorAdmin(admin.ModelAdmin):
    # optionally enable "save as new", by uncommenting line below
    save_as = True
    list_display = ('last_name', 'first_name', 'date_of_birth', 'date_of_death')
    fields = ['first_name', 'last_name', ('date_of_birth', 'date_of_death')]


# Register the admin class with the associated model
admin.site.register(Author, AuthorAdmin)

# Register the Admin classes for Book using the decorator
@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'display_genre')

# Register the Admin classes for BookInstance using the decorator
@admin.register(BookInstance)
class BookInstanceAdmin(admin.ModelAdmin):
    list_display = ('book', 'due_back', 'status')
    list_filter = ('status', 'due_back')
    fieldsets = (
        (None, {
            'fields': ('book', 'imprint', 'id')
        }),
        ('Availability', {
            'fields': ('status', 'due_back')
        }),
    )
