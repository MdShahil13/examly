from sqlalchemy import Column, Integer, String, ForeignKey, UniqueConstraint

from database import Base


class Answer(Base):
    __tablename__ = "answers"

    id = Column(Integer, primary_key=True, index=True)

    attempt_id = Column(
        Integer,
        ForeignKey("attempts.id"),
        nullable=False
    )

    question_id = Column(
        Integer,
        ForeignKey("questions.id"),
        nullable=False
    )

    option_id = Column(
        Integer,
        ForeignKey("options.id"),
        nullable=True
    )

    answer_value = Column(
        String,
        nullable=True
    )

    __table_args__ = (
        UniqueConstraint(
            "attempt_id",
            "question_id",
            name="uq_attempt_question"
        ),
    )