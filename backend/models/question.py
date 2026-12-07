
from sqlalchemy import Column, Integer, String, ForeignKey, Text

from database import Base


class Question(Base):
    __tablename__ = "questions"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    test_id = Column(
        Integer,
        ForeignKey("tests.id"),
        nullable=False
    )

    question_text = Column(
        Text,
        nullable=False
    )

    marks = Column(
        Integer,
        nullable=False
    )

    question_type = Column(
        String,
        nullable=False,
        default="mcq"
    )

    correct_answer = Column(
        String,
        nullable=True
    )

    explanation = Column(
        Text,
        nullable=True
    )
