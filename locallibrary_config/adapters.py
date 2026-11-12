from allauth.account.models import EmailAddress
from allauth.account.utils import user_email
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter


class SocialAccountAdapter(DefaultSocialAccountAdapter):
    def pre_social_login(self, request, sociallogin):
        if sociallogin.account.provider == 'canvas' and not sociallogin.email_addresses:
            print("Canvas social login pre-processing")
            print(f"Social login extra data: {sociallogin.account.extra_data}")
            email = sociallogin.account.extra_data.get('userinfo', {}).get('primary_email')
            if email:
                user_email(sociallogin.user, email)
                sociallogin.email_addresses = [
                    EmailAddress(email=email, verified=True, primary=True)
                ]