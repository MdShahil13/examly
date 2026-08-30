from pydantic import BaseModel


class AttemptCreate(BaseModel):
    test_id: int