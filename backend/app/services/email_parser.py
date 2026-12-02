import csv
import datetime
import email
import email.utils
import io
from dataclasses import dataclass
from typing import Optional


@dataclass
class ParsedEmail:
    user_id: str
    sender: Optional[str]
    subject: Optional[str]
    body: str
    received_at: datetime.datetime
    message_id: Optional[str]
    source: str


def _parse_date(value: Optional[str]) -> datetime.datetime:
    if not value:
        return datetime.datetime.utcnow()
    try:
        parsed = email.utils.parsedate_to_datetime(value)
        if parsed is not None:
            return parsed.replace(tzinfo=None)
    except (TypeError, ValueError):
        pass
    for fmt in ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d", "%Y-%m-%dT%H:%M:%S"):
        try:
            return datetime.datetime.strptime(value, fmt)
        except ValueError:
            continue
    return datetime.datetime.utcnow()


def parse_csv(content: bytes) -> tuple[list[ParsedEmail], list[str]]:
    errors: list[str] = []
    parsed: list[ParsedEmail] = []

    text = content.decode("utf-8-sig", errors="replace")
    reader = csv.DictReader(io.StringIO(text))

    required = {"user_id", "body"}
    if not reader.fieldnames or not required.issubset({f.strip() for f in reader.fieldnames}):
        errors.append(
            f"CSV must contain at least columns: {sorted(required)}. "
            f"Found: {reader.fieldnames}"
        )
        return parsed, errors

    for i, row in enumerate(reader, start=2):
        user_id = (row.get("user_id") or "").strip()
        body = (row.get("body") or "").strip()
        if not user_id or not body:
            errors.append(f"Row {i}: missing user_id or body, skipped")
            continue
        parsed.append(
            ParsedEmail(
                user_id=user_id,
                sender=(row.get("sender") or "").strip() or None,
                subject=(row.get("subject") or "").strip() or None,
                body=body,
                received_at=_parse_date(row.get("received_at")),
                message_id=(row.get("message_id") or "").strip() or None,
                source="csv",
            )
        )
    return parsed, errors


def _extract_body(msg: email.message.Message) -> str:
    if msg.is_multipart():
        for part in msg.walk():
            if part.get_content_type() == "text/plain" and not part.get_filename():
                payload = part.get_payload(decode=True)
                if payload:
                    charset = part.get_content_charset() or "utf-8"
                    return payload.decode(charset, errors="replace")
        for part in msg.walk():
            if part.get_content_type() == "text/html" and not part.get_filename():
                payload = part.get_payload(decode=True)
                if payload:
                    charset = part.get_content_charset() or "utf-8"
                    return payload.decode(charset, errors="replace")
        return ""
    payload = msg.get_payload(decode=True)
    if payload:
        charset = msg.get_content_charset() or "utf-8"
        return payload.decode(charset, errors="replace")
    return msg.get_payload() or ""


def parse_eml(content: bytes, default_user_id: Optional[str] = None) -> tuple[Optional[ParsedEmail], Optional[str]]:
    try:
        msg = email.message_from_bytes(content)
    except Exception as exc:  # malformed .eml
        return None, f"Could not parse .eml file: {exc}"

    from_header = msg.get("From", "")
    _, from_addr = email.utils.parseaddr(from_header)
    user_id = default_user_id or from_addr or from_header or "unknown"

    body = _extract_body(msg).strip()
    if not body:
        return None, "No text body found in .eml file"

    return (
        ParsedEmail(
            user_id=user_id,
            sender=from_addr or from_header or None,
            subject=msg.get("Subject"),
            body=body,
            received_at=_parse_date(msg.get("Date")),
            message_id=msg.get("Message-ID"),
            source="eml",
        ),
        None,
    )
