from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import or_

from schemas.test import TestCreate
from database import get_db
from models.test import Test


router = APIRouter()


@router.post("/tests")
def create_test(
    test: TestCreate,
    db: Session = Depends(get_db)
):
    new_test = Test(
    title=test.title,
    exam_type=test.exam_type,
    subject=test.subject,
    duration_minutes=test.duration_minutes,
    school_name=test.school_name
)

    db.add(new_test)
    db.commit()
    db.refresh(new_test)

    return {
        "id": new_test.id,
        "title": new_test.title,
        "exam_type": new_test.exam_type,
        "subject": new_test.subject,
        "duration_minutes": new_test.duration_minutes,
        "school_name": new_test.school_name
    }


@router.get("/tests")
def get_tests(
    exam_type: str | None = None,
    school_name: str | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Test)

    # JEE students see:
    # JEE + COMMON
    #
    # NEET students see:
    # NEET + COMMON
    #
    # COMMON students/tests are available to both.
    if exam_type:
        query = query.filter(
            or_(
                Test.exam_type == exam_type,
                Test.exam_type == "COMMON"
            )
        )
    if school_name:
        query = query.filter(
        Test.school_name == school_name
    )

    return query.all()


@router.get("/tests/{test_id}")
def get_test(
    test_id: int,
    db: Session = Depends(get_db)
):
    test = (
        db.query(Test)
        .filter(Test.id == test_id)
        .first()
    )

    if not test:
        raise HTTPException(
            status_code=404,
            detail="Test not found"
        )

    return {
        "id": test.id,
        "title": test.title,
        "exam_type": test.exam_type,
        "subject": test.subject,
        "duration_minutes": test.duration_minutes,
        "school_name": test.school_name
    }

@router.put("/tests/{test_id}")
def update_test(
    test_id: int,
    test: TestCreate,
    db: Session = Depends(get_db)
):
    existing_test = (
        db.query(Test)
        .filter(Test.id == test_id)
        .first()
    )

    if not existing_test:
        raise HTTPException(
            status_code=404,
            detail="Test not found"
        )

    existing_test.title = test.title
    existing_test.exam_type = test.exam_type
    existing_test.subject = test.subject
    existing_test.duration_minutes = test.duration_minutes
    existing_test.school_name = test.school_name

    db.commit()
    db.refresh(existing_test)

    return {
        "id": existing_test.id,
        "title": existing_test.title,
        "exam_type": existing_test.exam_type,
        "subject": existing_test.subject,
        "duration_minutes": existing_test.duration_minutes,
        "school_name": existing_test.school_name
    }

@router.delete("/tests/{test_id}")
def delete_test(
    test_id: int,
    db: Session = Depends(get_db)
):
    existing_test = (
        db.query(Test)
        .filter(Test.id == test_id)
        .first()
    )

    if not existing_test:
        raise HTTPException(
            status_code=404,
            detail="Test not found"
        )

    db.delete(existing_test)
    db.commit()

    return {
        "message": "Test deleted successfully",
        "id": test_id
    }