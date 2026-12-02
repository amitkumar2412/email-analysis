import datetime

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    user_id = Column(String, unique=True, index=True, nullable=False)
    display_name = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    emails = relationship("Email", back_populates="user", cascade="all, delete-orphan")


class Email(Base):
    __tablename__ = "emails"
    __table_args__ = (UniqueConstraint("message_id", name="uq_email_message_id"),)

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    message_id = Column(String, nullable=True, index=True)
    sender = Column(String, nullable=True)
    subject = Column(String, nullable=True)
    body = Column(Text, nullable=False)
    received_at = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    source = Column(String, default="csv")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="emails")
    analysis = relationship(
        "Analysis", back_populates="email", uselist=False, cascade="all, delete-orphan"
    )


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True)
    email_id = Column(Integer, ForeignKey("emails.id"), unique=True, nullable=False)

    category = Column(String, nullable=False, index=True)
    sentiment_score = Column(Float, nullable=False)
    priority = Column(String, nullable=False, index=True)
    confidence = Column(Float, nullable=False)
    summary = Column(Text, nullable=False)
    suggested_action = Column(Text, nullable=False)
    reasoning = Column(Text, nullable=False)

    model = Column(String, nullable=False)
    analyzed_at = Column(DateTime, default=datetime.datetime.utcnow)

    email = relationship("Email", back_populates="analysis")
