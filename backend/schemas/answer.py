from pydantic import BaseModel


class AnswerCreate(BaseModel):
    question_id: int
    option_id: int | None = None
    answer_value: str | None = None


class AnswerSheetCreate(BaseModel):
    attempt_id: int
    answers: list[AnswerCreate]


class AnswerSaveCreate(BaseModel):
    attempt_id: int
    question_id: int
    option_id: int | None = None
    answer_value: str | None = None