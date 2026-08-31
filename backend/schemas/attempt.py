from pydantic import BaseModel
from typing import Optional


class AttemptCreate(BaseModel):
    test_id: int
    student_id: Optional[int] = None