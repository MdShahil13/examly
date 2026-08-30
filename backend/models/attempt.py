from sqlalchemy import Column, Integer, DateTime, ForeignKey, String
from datetime import datetime

from database import Base


class Attempt(Base):
    __tablename__ = "attempts"

    id = Column(Integer, primary_key=True, index=True)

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

    status = Column(
        String,
        default="in_progress",
        nullable=False
    )

    submitted_at = Column(
        DateTime,
        nullable=True
    )