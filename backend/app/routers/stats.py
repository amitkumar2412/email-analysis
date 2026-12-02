import collections
import datetime

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Analysis, Email, User
from app.schemas import CATEGORIES, PRIORITIES, OverviewStats, TimelinePoint, UserStats

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/overview", response_model=OverviewStats)
def overview(db: Session = Depends(get_db)):
    total_emails = db.query(func.count(Email.id)).scalar() or 0
    analyzed = db.query(func.count(Analysis.id)).scalar() or 0

    by_category = {c: 0 for c in CATEGORIES}
    for category, count in (
        db.query(Analysis.category, func.count(Analysis.id)).group_by(Analysis.category).all()
    ):
        by_category[category] = count

    by_priority = {p: 0 for p in PRIORITIES}
    for priority, count in (
        db.query(Analysis.priority, func.count(Analysis.id)).group_by(Analysis.priority).all()
    ):
        by_priority[priority] = count

    avg_sentiment = db.query(func.avg(Analysis.sentiment_score)).scalar() or 0.0

    return OverviewStats(
        total_emails=total_emails,
        analyzed=analyzed,
        pending=total_emails - analyzed,
        by_category=by_category,
        by_priority=by_priority,
        avg_sentiment=round(float(avg_sentiment), 3),
    )


@router.get("/by-user", response_model=list[UserStats])
def by_user(db: Session = Depends(get_db)):
    rows = (
        db.query(User.user_id, Analysis.category, Analysis.sentiment_score, Email.received_at)
        .join(Email, Email.user_id == User.id)
        .join(Analysis, Analysis.email_id == Email.id)
        .all()
    )

    grouped: dict[str, list] = collections.defaultdict(list)
    for user_id, category, sentiment_score, received_at in rows:
        grouped[user_id].append((category, sentiment_score, received_at))

    results = []
    for user_id, items in grouped.items():
        by_category = collections.Counter(category for category, _, _ in items)
        avg_sentiment = sum(s for _, s, _ in items) / len(items)
        last_email_at = max(r for _, _, r in items)
        dominant_category = by_category.most_common(1)[0][0] if by_category else None

        results.append(
            UserStats(
                user_id=user_id,
                total_emails=len(items),
                by_category=dict(by_category),
                avg_sentiment=round(avg_sentiment, 3),
                last_email_at=last_email_at,
                dominant_category=dominant_category,
            )
        )

    results.sort(key=lambda u: u.last_email_at or datetime.datetime.min, reverse=True)
    return results


@router.get("/timeline", response_model=list[TimelinePoint])
def timeline(db: Session = Depends(get_db)):
    rows = (
        db.query(Email.received_at, Analysis.category)
        .join(Analysis, Analysis.email_id == Email.id)
        .all()
    )

    buckets: dict[str, dict[str, int]] = collections.defaultdict(lambda: {c: 0 for c in CATEGORIES})
    for received_at, category in rows:
        day = received_at.strftime("%Y-%m-%d")
        buckets[day][category] = buckets[day].get(category, 0) + 1

    points = []
    for day in sorted(buckets.keys()):
        points.append(TimelinePoint(date=day, **buckets[day]))
    return points
