"""Community routes: feed, posting (Pro), comments, reports and moderation. Storage lives in community.py."""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from typing import Callable, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import func, or_
from sqlmodel import Session, select

from . import billing, community as C, db
from .data.ingredients import INGREDIENTS
from .data.recipes import RECIPES, RECIPES_BY_ID

Meal = Literal["breakfast", "lunch", "dinner", "snack", "dessert", "drink"]
UPLOAD_TTL = 3600  # an upload must be used in a post within an hour


def _since(hours: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(hours=hours)).isoformat(timespec="seconds")


def _signed_in(u: db.User) -> None:
    if not u.google_sub:
        raise HTTPException(401, "Sign in with Google to join the conversation.")


def _admin(u: db.User) -> None:
    if not (u.google_sub and C.is_admin(u.email)):
        raise HTTPException(403, "Only PlantPath moderators can do this.")


def can_post(u: db.User) -> tuple[bool, Optional[str]]:
    if not C.enabled():
        return False, "coming-soon"
    if not u.google_sub:
        return False, "sign-in"
    if not billing.is_pro(u):
        return False, "pro"
    return True, None


def _media_out(p: db.CommunityPost) -> list[dict]:
    out = []
    for m in p.media or []:
        item = {"kind": m["kind"], "url": C.media_url(m["key"]), "width": m.get("width"), "height": m.get("height")}
        if m.get("cardKey"):
            item["cardUrl"] = C.media_url(m["cardKey"])
        if m.get("thumbKey"):
            item["posterUrl"] = C.media_url(m["thumbKey"])
        if m.get("thumbCardKey"):
            item["posterCardUrl"] = C.media_url(m["thumbCardKey"])
        if m.get("duration") is not None:
            item["duration"] = m["duration"]
        out.append(item)
    return out


def post_out(p: db.CommunityPost, u: db.User, full: bool = False) -> dict:
    r = RECIPES_BY_ID.get(p.recipe_id) if p.recipe_id else None
    out = {
        "id": p.id, "createdAt": p.created_at, "author": p.author_name, "dish": p.dish,
        "cuisine": p.cuisine, "meal": p.meal, "tags": p.tags or [], "minutes": p.minutes,
        "language": p.language, "mediaKind": p.media_kind, "media": _media_out(p) if C.enabled() else [],
        "commentCount": p.comment_count, "isMine": p.user_id == u.id, "status": p.status,
        "recipe": {"id": r["id"], "title": r["title"]} if r else None,
        "excerpt": p.body[:160],
    }
    if full:
        out.update(body=p.body, ingredients=p.ingredients or [])
        if p.status == "hidden" and p.user_id == u.id:
            out["hiddenNote"] = "This post is hidden while a moderator reviews it."
    return out


def _visible(p: Optional[db.CommunityPost], u: db.User) -> db.CommunityPost:
    if not p or p.status == "removed" or (p.status == "hidden" and p.user_id != u.id and not C.is_admin(u.email)):
        raise HTTPException(404, "This post isn't available.")
    return p


def _post_keys(p: db.CommunityPost) -> list[str]:
    keys = []
    for m in p.media or []:
        keys += [m.get("key"), m.get("cardKey"), m.get("thumbKey"), m.get("thumbCardKey")]
    return [k for k in keys if k]


def purge_user(s: Session, user_id: str) -> None:
    """Account deletion: remove the person's files from storage and fix comment counts on others' posts."""
    posts = s.exec(select(db.CommunityPost).where(db.CommunityPost.user_id == user_id)).all()
    keys = [k for p in posts for k in _post_keys(p)]
    ups = s.exec(select(db.CommunityUpload).where(db.CommunityUpload.user_id == user_id,
                                                  db.CommunityUpload.used == False)).all()  # noqa: E712
    C.delete_keys(keys + [x.key for x in ups])
    mine = {p.id for p in posts}
    for c in s.exec(select(db.CommunityComment).where(db.CommunityComment.user_id == user_id)).all():
        if c.post_id not in mine and c.status == "live":
            p = s.get(db.CommunityPost, c.post_id)
            if p:
                p.comment_count = max(0, p.comment_count - 1)
                s.add(p)
    for c in (s.exec(select(db.CommunityComment).where(db.CommunityComment.post_id.in_(list(mine)))).all() if mine else []):
        s.delete(c)


class UploadIn(BaseModel):
    kind: Literal["photo", "video", "thumb"]
    contentType: str = Field(max_length=40)
    size: int = Field(gt=0)


class PostIn(BaseModel):
    dish: str = Field(min_length=2, max_length=80)
    body: str = Field(min_length=10, max_length=2000)
    cuisine: Optional[str] = Field(None, max_length=40)
    meal: Optional[Meal] = None
    tags: list[str] = Field(default_factory=list, max_length=8)
    ingredients: list[str] = Field(default_factory=list, max_length=12)
    minutes: Optional[int] = Field(None, ge=1, le=600)
    recipeId: Optional[str] = Field(None, max_length=80)
    language: Literal["en", "hi", "pa", "other"] = "en"
    photos: list[str] = Field(default_factory=list, max_length=10)
    video: Optional[str] = Field(None, max_length=120)
    thumb: Optional[str] = Field(None, max_length=120)
    plantBased: bool
    consent: bool


class CommentIn(BaseModel):
    text: str = Field(min_length=1, max_length=600)


class ReportIn(BaseModel):
    reason: Literal["not-plant-based", "unsafe", "rude", "spam", "privacy", "other"]
    text: str = Field("", max_length=500)


class ModerateIn(BaseModel):
    action: Literal["hide", "restore", "remove"]
    reason: str = Field("", max_length=200)


def build_router(current_user: Callable) -> APIRouter:
    r = APIRouter(prefix="/community")

    @r.get("/config")
    def config(u: db.User = Depends(current_user)):
        ok, why = can_post(u)
        lim = C.limits()
        return {
            "enabled": C.enabled(), "canPost": ok, "reason": why, "signedIn": bool(u.google_sub),
            "isPro": billing.is_pro(u), "isAdmin": bool(u.google_sub and C.is_admin(u.email)),
            "limits": {k: lim[k] for k in ("maxPhotos", "photoMaxBytes", "videoMaxBytes", "videoMaxSeconds",
                                           "thumbMaxBytes", "postsPerDay")},
            "imageTypes": list(C.IMAGE_TYPES), "videoTypes": list(C.VIDEO_TYPES),
            "cuisines": C.CUISINES, "meals": C.MEALS, "tags": C.TAGS, "languages": C.LANGUAGES,
            "recipes": [{"id": x["id"], "title": x["title"]} for x in RECIPES],
            "ingredients": sorted({i["name"] for i in INGREDIENTS.values()}),
        }

    @r.post("/uploads")
    def create_upload(body: UploadIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        ok, why = can_post(u)
        if not ok:
            raise HTTPException(503 if why == "coming-soon" else 403 if why == "pro" else 401,
                                {"coming-soon": "Community posting is coming soon.",
                                 "sign-in": "Sign in with Google to post.",
                                 "pro": "Posting to Community is part of PlantPath Pro."}[why])
        lim = C.limits()
        types = C.VIDEO_TYPES if body.kind == "video" else C.IMAGE_TYPES
        if body.contentType not in types:
            raise HTTPException(400, "Videos must be MP4 or MOV." if body.kind == "video"
                                else "Photos must be JPEG, PNG or WebP.")
        cap = {"photo": lim["photoMaxBytes"], "video": lim["videoMaxBytes"], "thumb": lim["thumbMaxBytes"]}[body.kind]
        if body.size > cap:
            raise HTTPException(400, f"That file is over {cap // (1024 * 1024)} MB.")
        recent = s.exec(select(func.count()).select_from(db.CommunityUpload).where(
            db.CommunityUpload.user_id == u.id, db.CommunityUpload.created_at > C.now() - 86400)).one()
        if recent >= lim["postsPerDay"] * (lim["maxPhotos"] + 2):
            raise HTTPException(429, "You've uploaded a lot today. Please try again tomorrow.")
        used = s.exec(select(func.coalesce(func.sum(db.CommunityPost.bytes), 0)).where(
            db.CommunityPost.user_id == u.id, db.CommunityPost.status != "removed")).one()
        if used + body.size > lim["userQuotaBytes"]:
            raise HTTPException(400, "You've reached your storage limit. Delete an older post to share a new one.")
        key = C.new_tmp_key(body.contentType)
        form = C.presign_upload(key, body.contentType, cap)
        s.add(db.CommunityUpload(key=key, user_id=u.id, kind=body.kind, content_type=body.contentType,
                                 created_at=C.now()))
        s.commit()
        return {"key": key, "url": form["url"], "fields": form["fields"], "maxBytes": cap}

    def _take(s: Session, u: db.User, key: Optional[str], kind: str) -> db.CommunityUpload:
        up = s.get(db.CommunityUpload, key) if key else None
        if not up or up.user_id != u.id or up.kind != kind or up.used or up.created_at < C.now() - UPLOAD_TTL:
            raise HTTPException(400, "One of your uploads expired. Please add it again.")
        return up

    @r.post("/posts")
    def create_post(body: PostIn, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        ok, why = can_post(u)
        if not ok:
            raise HTTPException(403 if why == "pro" else 401 if why == "sign-in" else 503,
                                "Posting to Community is part of PlantPath Pro." if why == "pro"
                                else "Sign in with Google to post." if why == "sign-in"
                                else "Community posting is coming soon.")
        if not body.plantBased:
            raise HTTPException(400, "Community is for fully plant-based dishes (no dairy, eggs, honey, meat or fish).")
        if not body.consent:
            raise HTTPException(400, "Please confirm you took these photos or videos and are happy to share them.")
        lim = C.limits()
        today = s.exec(select(func.count()).select_from(db.CommunityPost).where(
            db.CommunityPost.user_id == u.id, db.CommunityPost.created_at > _since(24))).one()
        if today >= lim["postsPerDay"]:
            raise HTTPException(429, f"You can share up to {lim['postsPerDay']} posts a day. Please try again tomorrow.")
        if body.video and body.photos:
            raise HTTPException(400, "Share either photos or one video, not both.")
        if not body.video and not body.photos:
            raise HTTPException(400, "Add at least one photo or a short video.")
        if len(body.photos) > lim["maxPhotos"]:
            raise HTTPException(400, f"Up to {lim['maxPhotos']} photos per post.")
        if body.video and not body.thumb:
            raise HTTPException(400, "The video cover image is missing. Please add the video again.")
        if body.recipeId and body.recipeId not in RECIPES_BY_ID:
            raise HTTPException(400, "That PlantPath recipe wasn't found.")
        if body.cuisine and body.cuisine not in C.CUISINES:
            raise HTTPException(400, "Pick a cuisine from the list.")
        tags = [t for t in dict.fromkeys(body.tags) if t in C.TAGS]
        ingredients = [C.clean_text(x)[:40] for x in body.ingredients if C.clean_text(x)][:12]

        pid = uuid.uuid4().hex
        uploads = ([_take(s, u, body.video, "video"), _take(s, u, body.thumb, "thumb")] if body.video
                   else [_take(s, u, k, "photo") for k in body.photos])
        if len({x.key for x in uploads}) != len(uploads):
            raise HTTPException(400, "The same file was added twice.")
        media, written = [], []
        try:
            if body.video:
                v = C.process_video(body.video, f"{C.MEDIA_PREFIX}{pid}/video.mp4", lim["videoMaxBytes"],
                                    lim["videoMaxSeconds"])
                written.append(v["key"])
                t = C.process_photo(body.thumb, f"{C.MEDIA_PREFIX}{pid}/poster.jpg", lim["thumbMaxBytes"])
                written += [t["key"], t["cardKey"]]
                media.append({"kind": "video", "key": v["key"], "bytes": v["bytes"], "duration": v["duration"],
                              "thumbKey": t["key"], "thumbCardKey": t["cardKey"],
                              "width": t["width"], "height": t["height"]})
            else:
                for i, k in enumerate(body.photos):
                    ph = C.process_photo(k, f"{C.MEDIA_PREFIX}{pid}/{i + 1}.jpg", lim["photoMaxBytes"])
                    written += [ph["key"], ph["cardKey"]]
                    media.append({"kind": "photo", **ph})
        except C.MediaError as e:
            C.delete_keys(written)
            raise HTTPException(400, str(e))
        total = sum(m.get("bytes", 0) for m in media)
        p = db.CommunityPost(
            id=pid, user_id=u.id, author_name=C.public_name(u.display_name), dish=C.clean_text(body.dish),
            body=body.body.strip(), cuisine=body.cuisine, meal=body.meal, tags=tags, ingredients=ingredients,
            minutes=body.minutes, recipe_id=body.recipeId, language=body.language,
            media_kind="video" if body.video else "photos", media=media, bytes=total,
            search_text=C.search_text(body.dish, body.body, ingredients, body.cuisine, tags, body.meal),
        )
        s.add(p)
        for up in uploads:
            up.used = True
            s.add(up)
        s.commit()
        C.delete_keys([x.key for x in uploads])  # originals (with their metadata) are no longer needed
        return post_out(p, u, full=True)

    @r.get("/posts")
    def feed(q: str = Query("", max_length=80), cuisine: str = "", meal: str = "", tag: str = "",
             recipe: str = "", mine: bool = False, cursor: str = "", limit: int = Query(12, ge=1, le=30),
             u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        stmt = select(db.CommunityPost)
        if mine:
            stmt = stmt.where(db.CommunityPost.user_id == u.id, db.CommunityPost.status != "removed")
        else:
            stmt = stmt.where(or_(db.CommunityPost.status == "live",
                                  (db.CommunityPost.status == "hidden") & (db.CommunityPost.user_id == u.id)))
        if cuisine:
            stmt = stmt.where(db.CommunityPost.cuisine == cuisine)
        if meal:
            stmt = stmt.where(db.CommunityPost.meal == meal)
        if recipe:
            stmt = stmt.where(db.CommunityPost.recipe_id == recipe)
        if tag:
            # tags is JSON; match the quoted value in its text form (works on SQLite and Postgres).
            from sqlalchemy import String, cast
            stmt = stmt.where(cast(db.CommunityPost.tags, String).like(f'%"{tag}"%'))
        for word in C.clean_text(q).lower().split(" ")[:5]:
            if word:
                esc = word.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
                stmt = stmt.where(db.CommunityPost.search_text.like(f"%{esc}%", escape="\\"))
        if cursor:
            try:
                ts, cid = cursor.split("|", 1)
            except ValueError:
                raise HTTPException(400, "Bad cursor")
            stmt = stmt.where(or_(db.CommunityPost.created_at < ts,
                                  (db.CommunityPost.created_at == ts) & (db.CommunityPost.id < cid)))
        rows = s.exec(stmt.order_by(db.CommunityPost.created_at.desc(), db.CommunityPost.id.desc())
                      .limit(limit + 1)).all()
        nxt = f"{rows[limit - 1].created_at}|{rows[limit - 1].id}" if len(rows) > limit else None
        return {"items": [post_out(p, u) for p in rows[:limit]], "nextCursor": nxt}

    @r.get("/posts/{pid}")
    def post_detail(pid: str, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        p = _visible(s.get(db.CommunityPost, pid), u)
        comments = s.exec(select(db.CommunityComment).where(
            db.CommunityComment.post_id == pid,
            or_(db.CommunityComment.status == "live",
                (db.CommunityComment.status == "hidden") & (db.CommunityComment.user_id == u.id)))
            .order_by(db.CommunityComment.id)).all()
        return {**post_out(p, u, full=True),
                "comments": [{"id": c.id, "author": c.author_name, "text": c.text, "createdAt": c.created_at,
                              "isMine": c.user_id == u.id, "hidden": c.status == "hidden"} for c in comments]}

    @r.delete("/posts/{pid}")
    def delete_post(pid: str, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        p = s.get(db.CommunityPost, pid)
        if not p or p.user_id != u.id:
            raise HTTPException(404, "This post isn't available.")
        C.delete_keys(_post_keys(p))
        for c in s.exec(select(db.CommunityComment).where(db.CommunityComment.post_id == pid)).all():
            s.delete(c)
        s.delete(p)
        s.commit()
        return {"deleted": True}

    @r.post("/posts/{pid}/comments")
    def add_comment(pid: str, body: CommentIn, u: db.User = Depends(current_user),
                    s: Session = Depends(db.get_session)):
        _signed_in(u)
        p = _visible(s.get(db.CommunityPost, pid), u)
        text = body.text.strip()
        if not text:
            raise HTTPException(400, "Write something first.")
        n = s.exec(select(func.count()).select_from(db.CommunityComment).where(
            db.CommunityComment.user_id == u.id, db.CommunityComment.created_at > _since(24))).one()
        if n >= C.limits()["commentsPerDay"]:
            raise HTTPException(429, "You've commented a lot today. Please try again tomorrow.")
        c = db.CommunityComment(post_id=pid, user_id=u.id, author_name=C.public_name(u.display_name), text=text)
        p.comment_count += 1
        s.add(c)
        s.add(p)
        s.commit()
        s.refresh(c)
        return {"id": c.id, "author": c.author_name, "text": c.text, "createdAt": c.created_at, "isMine": True,
                "hidden": False}

    @r.delete("/comments/{cid}")
    def delete_comment(cid: int, u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        c = s.get(db.CommunityComment, cid)
        p = s.get(db.CommunityPost, c.post_id) if c else None
        if not c or (c.user_id != u.id and not (p and p.user_id == u.id)):
            raise HTTPException(404, "Comment not found")
        if p and c.status == "live":
            p.comment_count = max(0, p.comment_count - 1)
            s.add(p)
        s.delete(c)
        s.commit()
        return {"deleted": True}

    def _report(s: Session, u: db.User, kind: str, target, body: ReportIn) -> dict:
        _signed_in(u)
        tid = str(target.id)
        dup = s.exec(select(db.Report).where(db.Report.user_id == u.id, db.Report.kind == kind,
                                             db.Report.target_id == tid)).first()
        if target.user_id == u.id:
            raise HTTPException(400, "You can delete your own post or comment instead.")
        if not dup:
            s.add(db.Report(user_id=u.id, kind=kind, target_id=tid, text=f"[{body.reason}] {body.text}".strip()))
            target.report_count += 1
            if target.status == "live" and target.report_count >= C.limits()["hideAfterReports"]:
                target.status = "hidden"
                if kind == "post":
                    target.hidden_reason = "reports"
                else:
                    p = s.get(db.CommunityPost, target.post_id)
                    if p:
                        p.comment_count = max(0, p.comment_count - 1)
                        s.add(p)
            s.add(target)
            s.commit()
        return {"ok": True}

    @r.post("/posts/{pid}/report")
    def report_post(pid: str, body: ReportIn, u: db.User = Depends(current_user),
                    s: Session = Depends(db.get_session)):
        return _report(s, u, "post", _visible(s.get(db.CommunityPost, pid), u), body)

    @r.post("/comments/{cid}/report")
    def report_comment(cid: int, body: ReportIn, u: db.User = Depends(current_user),
                       s: Session = Depends(db.get_session)):
        c = s.get(db.CommunityComment, cid)
        if not c or c.status == "removed":
            raise HTTPException(404, "Comment not found")
        return _report(s, u, "comment", c, body)

    # ------------------------------------------------------------ moderation (ADMIN_EMAILS)

    @r.get("/admin/queue")
    def admin_queue(u: db.User = Depends(current_user), s: Session = Depends(db.get_session)):
        _admin(u)
        posts = s.exec(select(db.CommunityPost).where(
            db.CommunityPost.status != "removed",
            or_(db.CommunityPost.status == "hidden", db.CommunityPost.report_count > 0))
            .order_by(db.CommunityPost.report_count.desc()).limit(100)).all()
        comments = s.exec(select(db.CommunityComment).where(
            db.CommunityComment.status != "removed",
            or_(db.CommunityComment.status == "hidden", db.CommunityComment.report_count > 0))
            .order_by(db.CommunityComment.report_count.desc()).limit(100)).all()

        def reasons(kind: str, tid: str) -> list[str]:
            return [x.text for x in s.exec(select(db.Report).where(db.Report.kind == kind,
                                                                   db.Report.target_id == tid)).all()]
        return {
            "posts": [{**post_out(p, u, full=True), "reportCount": p.report_count,
                       "reports": reasons("post", p.id)} for p in posts],
            "comments": [{"id": c.id, "postId": c.post_id, "author": c.author_name, "text": c.text,
                          "status": c.status, "reportCount": c.report_count,
                          "reports": reasons("comment", str(c.id))} for c in comments],
        }

    @r.post("/admin/posts/{pid}")
    def moderate_post(pid: str, body: ModerateIn, u: db.User = Depends(current_user),
                      s: Session = Depends(db.get_session)):
        _admin(u)
        p = s.get(db.CommunityPost, pid)
        if not p or p.status == "removed":
            raise HTTPException(404, "Post not found")
        if body.action == "remove":
            C.delete_keys(_post_keys(p))  # files go; the row stays (status removed) as a moderation record
            p.media, p.bytes, p.status = [], 0, "removed"
        elif body.action == "hide":
            p.status = "hidden"
        else:
            p.status, p.report_count = "live", 0
        p.hidden_reason = body.reason or body.action
        p.updated_at = db.now_iso()
        s.add(p)
        s.commit()
        return {"id": p.id, "status": p.status}

    @r.post("/admin/comments/{cid}")
    def moderate_comment(cid: int, body: ModerateIn, u: db.User = Depends(current_user),
                         s: Session = Depends(db.get_session)):
        _admin(u)
        c = s.get(db.CommunityComment, cid)
        if not c or c.status == "removed":
            raise HTTPException(404, "Comment not found")
        p = s.get(db.CommunityPost, c.post_id)
        was_live = c.status == "live"
        c.status = {"hide": "hidden", "remove": "removed", "restore": "live"}[body.action]
        if body.action == "restore":
            c.report_count = 0
        if p and was_live != (c.status == "live"):
            p.comment_count = max(0, p.comment_count + (1 if c.status == "live" else -1))
            s.add(p)
        s.add(c)
        s.commit()
        return {"id": c.id, "status": c.status}

    return r
