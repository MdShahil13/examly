from pydantic import BaseModel


class TestCreate(BaseModel):
    title: str
    exam_type: str = "JEE"
    subject: str = "Physics"
    duration_minutes: int = 30
    school_name: str = "Demo School"