from sqlalchemy import Column, Integer, String, ForeignKey
from database import Base


class Option(Base):
    __tablename__ = "options"

    id = Column(Integer, primary_key=True, index=True)

    question_id = Column(
        Integer,
        ForeignKey("questions.id"),
        nullable=False
    )

    option_text = Column(String, nullable=False)

    is_correct = Column(Integer, nullable=False)