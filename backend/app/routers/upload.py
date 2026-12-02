from fastapi import APIRouter, Depends, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Email, User
from app.schemas import UploadResult
from app.services.email_parser import ParsedEmail, parse_csv, parse_eml

router = APIRouter(prefix="/upload", tags=["upload"])


def _get_or_create_user(db: Session, user_id: str) -> User:
    user = db.query(User).filter(User.user_id == user_id).first()
    if user is None:
        user = User(user_id=user_id)
        db.add(user)
        db.flush()
    return user


def _insert_email(db: Session, parsed: ParsedEmail) -> bool:
    if parsed.message_id:
        existing = db.query(Email).filter(Email.message_id == parsed.message_id).first()
        if existing is not None:
            return False

    user = _get_or_create_user(db, parsed.user_id)
    email = Email(
        user_id=user.id,
        message_id=parsed.message_id,
        sender=parsed.sender,
        subject=parsed.subject,
        body=parsed.body,
        received_at=parsed.received_at,
        source=parsed.source,
    )
    db.add(email)
    return True


@router.post("/csv", response_model=UploadResult)
async def upload_csv(file: UploadFile, db: Session = Depends(get_db)):
    content = await file.read()
    parsed_emails, errors = parse_csv(content)

    inserted = 0
    skipped = 0
    for parsed in parsed_emails:
        if _insert_email(db, parsed):
            inserted += 1
        else:
            skipped += 1
    db.commit()

    return UploadResult(inserted=inserted, skipped=skipped, errors=errors)


@router.post("/eml", response_model=UploadResult)
async def upload_eml(files: list[UploadFile], db: Session = Depends(get_db)):
    inserted = 0
    skipped = 0
    errors: list[str] = []

    for file in files:
        content = await file.read()
        parsed, error = parse_eml(content)
        if error:
            errors.append(f"{file.filename}: {error}")
            skipped += 1
            continue
        if _insert_email(db, parsed):
            inserted += 1
        else:
            skipped += 1

    db.commit()
    return UploadResult(inserted=inserted, skipped=skipped, errors=errors)
