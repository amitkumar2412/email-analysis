import datetime
from typing import Optional

from pydantic import BaseModel

CATEGORIES = ["positive", "moderate", "negative", "bogus", "avoiding", "other"]
PRIORITIES = ["low", "medium", "high", "urgent"]


class AnalysisOut(BaseModel):
    category: str
    priority: str
    confidence: float
    summary: str
    suggested_action: str
    reasoning: str
    analyzed_at: datetime.datetime

    class Config:
        from_attributes = True


class EmailOut(BaseModel):
    id: int
    user_id: str
    sender: Optional[str]
    subject: Optional[str]
    body: str
    received_at: datetime.datetime
    source: str
    analysis: Optional[AnalysisOut] = None

    class Config:
        from_attributes = True


class EmailListItem(BaseModel):
    id: int
    user_id: str
    sender: Optional[str]
    subject: Optional[str]
    received_at: datetime.datetime
    category: Optional[str] = None
    priority: Optional[str] = None
    sentiment_score: Optional[float] = None


class UploadResult(BaseModel):
    inserted: int
    skipped: int
    errors: list[str]


class AnalysisRunResult(BaseModel):
    status: str
    total_pending: int


class AnalysisStatus(BaseModel):
    running: bool
    processed: int
    total: int
    failed: int
    started_at: Optional[datetime.datetime]
    finished_at: Optional[datetime.datetime]


class OverviewStats(BaseModel):
    total_emails: int
    analyzed: int
    pending: int
    by_category: dict[str, int]
    by_priority: dict[str, int]
    avg_sentiment: float


class UserStats(BaseModel):
    user_id: str
    total_emails: int
    by_category: dict[str, int]
    avg_sentiment: float
    last_email_at: Optional[datetime.datetime]
    dominant_category: Optional[str]


class TimelinePoint(BaseModel):
    date: str
    positive: int = 0
    moderate: int = 0
    negative: int = 0
    bogus: int = 0
    avoiding: int = 0
    other: int = 0


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []


class ChatResponse(BaseModel):
    reply: str
