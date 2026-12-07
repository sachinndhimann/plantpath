"""Google sign-in and session handling.

Flow: the browser gets a Google ID token from Google Identity Services and
POSTs it to /auth/google. We verify the token's signature, audience
(GOOGLE_CLIENT_ID), issuer and expiry with google-auth, then issue our own
short session as an httpOnly cookie. The Google token is never stored.

Guests (no account) can still try the app with an anonymous device id; when a
guest signs in for the first time their data moves to the new account.
"""
from __future__ import annotations

import os
import time
import uuid
from typing import Optional

import jwt
from fastapi import Response

GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
_DEV_SECRET = "dev-only-insecure-session-secret-change-me"
SESSION_SECRET = os.environ.get("SESSION_SECRET", _DEV_SECRET)
if SESSION_SECRET == _DEV_SECRET and os.environ.get("VERCEL_ENV") in ("production", "preview"):
    raise RuntimeError("Set SESSION_SECRET (32+ random characters) in the Vercel project's environment variables.")
SESSION_COOKIE = "pp_session"
SESSION_DAYS = int(os.environ.get("SESSION_DAYS", "30"))
COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "true" if os.environ.get("VERCEL") else "false").lower() == "true"
ALLOW_GUEST = os.environ.get("ALLOW_GUEST", "true").lower() == "true"


class AuthError(Exception):
    pass


def verify_google_token(credential: str) -> dict:
    """Return verified Google claims. Raises AuthError on any problem."""
    if not GOOGLE_CLIENT_ID:
        raise AuthError("Google sign-in isn't configured on the server (GOOGLE_CLIENT_ID).")
    from google.auth.transport import requests as g_requests
    from google.oauth2 import id_token

    try:
        claims = id_token.verify_oauth2_token(credential, g_requests.Request(), GOOGLE_CLIENT_ID)
    except ValueError as e:
        raise AuthError(f"Google sign-in could not be verified: {e}") from e
    if claims.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
        raise AuthError("Unexpected token issuer")
    if not claims.get("email_verified"):
        raise AuthError("Please use a Google account with a verified email address.")
    return claims


def new_user_id() -> str:
    return "g-" + uuid.uuid4().hex


def issue_session(response: Response, user_id: str) -> None:
    now = int(time.time())
    token = jwt.encode({"sub": user_id, "iat": now, "exp": now + SESSION_DAYS * 86400}, SESSION_SECRET, algorithm="HS256")
    response.set_cookie(SESSION_COOKIE, token, max_age=SESSION_DAYS * 86400, httponly=True,
                        secure=COOKIE_SECURE, samesite="lax", path="/")


def clear_session(response: Response) -> None:
    response.delete_cookie(SESSION_COOKIE, path="/")


def session_user_id(token: Optional[str]) -> Optional[str]:
    if not token:
        return None
    try:
        return jwt.decode(token, SESSION_SECRET, algorithms=["HS256"])["sub"]
    except jwt.PyJWTError:
        return None
