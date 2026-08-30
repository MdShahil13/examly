from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from schemas.test import TestCreate
from database import get_db
from models.test import Test

router = APIRouter()


@router.post("/tests")
def create_test(
    test: TestCreate,
    db: Session = Depends(get_db)
):
    new_test = Test(title=test.title)

    db.add(new_test)
    db.commit()
    db.refresh(new_test)

    return {
        "id": new_test.id,
        "title": new_test.title
    }

@router.get("/tests")
def get_tests(db: Session = Depends(get_db)):
    tests = db.query(Test).all()

    return tests