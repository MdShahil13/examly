from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from models.test import Test
from database import get_db
from models.question import Question
from models.option import Option
from schemas.question import QuestionCreate

router = APIRouter()


@router.post("/questions")
def create_question(
    question: QuestionCreate,
    db: Session = Depends(get_db)
):
    # Check that the test exists
    test_exists = (
        db.query(Test)
        .filter(Test.id == question.test_id)
        .first()
    )

    if not test_exists:
        raise HTTPException(
            status_code=404,
            detail="Test not found"
        )

    # Validate question type
    if question.question_type not in ["mcq", "numerical"]:
        raise HTTPException(
            status_code=400,
            detail="question_type must be 'mcq' or 'numerical'"
        )

    # -------------------------------------------------
    # MCQ validation
    # -------------------------------------------------

    if question.question_type == "mcq":

        if len(question.options) == 0:
            raise HTTPException(
                status_code=400,
                detail="MCQ question must have options"
            )

        correct_options = [
            option for option in question.options
            if option.is_correct
        ]

        if len(correct_options) != 1:
            raise HTTPException(
                status_code=400,
                detail="MCQ must have exactly one correct option"
            )

    # -------------------------------------------------
    # Numerical validation
    # -------------------------------------------------

    if question.question_type == "numerical":

        if not question.correct_answer:
            raise HTTPException(
                status_code=400,
                detail="Numerical question must have a correct_answer"
            )

        if len(question.options) > 0:
            raise HTTPException(
                status_code=400,
                detail="Numerical question cannot have options"
            )

    # -------------------------------------------------
    # Create question
    # -------------------------------------------------

    new_question = Question(
        test_id=question.test_id,
        question_text=question.question_text,
        marks=question.marks,
        question_type=question.question_type,
        correct_answer=question.correct_answer
    )

    db.add(new_question)
    db.flush()

    # -------------------------------------------------
    # Create options only for MCQ
    # -------------------------------------------------

    if question.question_type == "mcq":

        for option in question.options:

            new_option = Option(
                question_id=new_question.id,
                option_text=option.option_text,
                is_correct=option.is_correct
            )

            db.add(new_option)

    db.commit()
    db.refresh(new_question)

    return {
        "id": new_question.id,
        "test_id": new_question.test_id,
        "question_text": new_question.question_text,
        "marks": new_question.marks,
        "question_type": new_question.question_type,
        "correct_answer": new_question.correct_answer
        if question.question_type == "numerical"
        else None
    }

@router.put("/questions/{question_id}")
def update_question(
    question_id: int,
    question: QuestionCreate,
    db: Session = Depends(get_db)
):
    existing_question = (
        db.query(Question)
        .filter(Question.id == question_id)
        .first()
    )

    if not existing_question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    # Validate question type
    if question.question_type not in ["mcq", "numerical"]:
        raise HTTPException(
            status_code=400,
            detail="question_type must be 'mcq' or 'numerical'"
        )

    # Make sure the test exists
    test_exists = (
        db.query(Test)
        .filter(Test.id == question.test_id)
        .first()
    )

    if not test_exists:
        raise HTTPException(
            status_code=404,
            detail="Test not found"
        )

    # -------------------------------------------------
    # MCQ validation
    # -------------------------------------------------

    if question.question_type == "mcq":

        if len(question.options) == 0:
            raise HTTPException(
                status_code=400,
                detail="MCQ question must have options"
            )

        correct_options = [
            option for option in question.options
            if option.is_correct
        ]

        if len(correct_options) != 1:
            raise HTTPException(
                status_code=400,
                detail="MCQ must have exactly one correct option"
            )

    # -------------------------------------------------
    # Numerical validation
    # -------------------------------------------------

    if question.question_type == "numerical":

        if not question.correct_answer:
            raise HTTPException(
                status_code=400,
                detail="Numerical question must have a correct_answer"
            )

        if len(question.options) > 0:
            raise HTTPException(
                status_code=400,
                detail="Numerical question cannot have options"
            )

    # -------------------------------------------------
    # Update question
    # -------------------------------------------------

    existing_question.test_id = question.test_id
    existing_question.question_text = question.question_text
    existing_question.marks = question.marks
    existing_question.question_type = question.question_type
    existing_question.correct_answer = question.correct_answer

    # -------------------------------------------------
    # Remove old options
    # -------------------------------------------------

    old_options = (
        db.query(Option)
        .filter(Option.question_id == question_id)
        .all()
    )

    for option in old_options:
        db.delete(option)

    # -------------------------------------------------
    # Create new options for MCQ
    # -------------------------------------------------

    if question.question_type == "mcq":

        for option in question.options:

            new_option = Option(
                question_id=question_id,
                option_text=option.option_text,
                is_correct=option.is_correct
            )

            db.add(new_option)

    db.commit()
    db.refresh(existing_question)

    return {
        "message": "Question updated successfully",
        "id": existing_question.id,
        "test_id": existing_question.test_id,
        "question_text": existing_question.question_text,
        "marks": existing_question.marks,
        "question_type": existing_question.question_type,
        "correct_answer": (
            existing_question.correct_answer
            if existing_question.question_type == "numerical"
            else None
        )
    }


@router.delete("/questions/{question_id}")
def delete_question(
    question_id: int,
    db: Session = Depends(get_db)
):
    existing_question = (
        db.query(Question)
        .filter(Question.id == question_id)
        .first()
    )

    if not existing_question:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    # Delete options belonging to this question first
    options = (
        db.query(Option)
        .filter(Option.question_id == question_id)
        .all()
    )

    for option in options:
        db.delete(option)

    # Delete the question
    db.delete(existing_question)

    db.commit()

    return {
        "message": "Question deleted successfully",
        "id": question_id
    }




@router.get("/tests/{test_id}/questions")
def get_test_questions(
    test_id: int,
    db: Session = Depends(get_db)
):
    questions = (
        db.query(Question)
        .filter(Question.test_id == test_id)
        .all()
    )

    result = []

    for question in questions:

        options = (
            db.query(Option)
            .filter(Option.question_id == question.id)
            .all()
        )

        result.append({
            "id": question.id,
            "test_id": question.test_id,
            "question_text": question.question_text,
            "marks": question.marks,
            "question_type": question.question_type,
            "options": [
                {
                    "id": option.id,
                    "option_text": option.option_text
                }
                for option in options
            ]
        })

    return result