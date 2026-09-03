from sqlalchemy import Column, Integer, DateTime, ForeignKey, String, JSON
from datetime import datetime

from database import Base


class Attempt(Base):
    __tablename__ = "attempts"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    student_id = Column(
        Integer,
        ForeignKey("students.id"),
        nullable=True
    )

    test_id = Column(
        Integer,
        ForeignKey("tests.id"),
        nullable=False
    )

    started_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    deadline = Column(
        DateTime,
        nullable=True
    )

    status = Column(
        String,
        default="in_progress",
        nullable=False
    )

    submitted_at = Column(
        DateTime,
        nullable=True
    )

    warning_count = Column(
        Integer,
        default=0,
        nullable=False
    )

    # =========================================================
    # RANDOM QUESTION ORDER
    # =========================================================

    question_order = Column(
        JSON,
        nullable=True
    )

    # =========================================================
    # RANDOM OPTION ORDER
    # =========================================================

    option_order = Column(
        JSON,
        nullable=True
    )