from pydantic import BaseModel
from typing import Optional


class OptionCreate(BaseModel):

    option_text: str

    is_correct: bool


class QuestionCreate(BaseModel):

    test_id: int

    question_text: str

    marks: int

    question_type: str = "mcq"

    correct_answer: Optional[str] = None

    options: list[OptionCreate] = []