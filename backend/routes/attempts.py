from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db

from models.test import Test
from models.attempt import Attempt
from models.question import Question
from models.option import Option
from models.answer import Answer

from schemas.attempt import AttemptCreate


router = APIRouter()


# =========================================================
# CREATE ATTEMPT
# =========================================================

@router.post("/attempts")
def create_attempt(
    attempt: AttemptCreate,
    db: Session = Depends(get_db)
):
    # Check whether test exists
    test = (
        db.query(Test)
        .filter(Test.id == attempt.test_id)
        .first()
    )

    if not test:
        raise HTTPException(
            status_code=404,
            detail="Test not found"
        )

    # Create new attempt
    new_attempt = Attempt(
        test_id=attempt.test_id
    )

    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)

    return {
        "id": new_attempt.id,
        "test_id": new_attempt.test_id,
        "started_at": new_attempt.started_at,
        "status": new_attempt.status
    }


# =========================================================
# GET ATTEMPT / QUESTIONS
# =========================================================

@router.get("/attempts/{attempt_id}")
def get_attempt(
    attempt_id: int,
    db: Session = Depends(get_db)
):
    # Find attempt
    attempt = (
        db.query(Attempt)
        .filter(Attempt.id == attempt_id)
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Attempt not found"
        )

    # Get all questions belonging to this test
    questions = (
        db.query(Question)
        .filter(Question.test_id == attempt.test_id)
        .all()
    )

    result = []

    for question in questions:

        # Get options for the question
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

    return {
        "attempt_id": attempt.id,
        "test_id": attempt.test_id,
        "started_at": attempt.started_at,
        "status": attempt.status,
        "questions": result
    }


# =========================================================
# GET FINAL RESULT
# =========================================================

@router.get("/attempts/{attempt_id}/result")
def get_attempt_result(
    attempt_id: int,
    db: Session = Depends(get_db)
):

    # -----------------------------------------------------
    # Find attempt
    # -----------------------------------------------------

    attempt = (
        db.query(Attempt)
        .filter(Attempt.id == attempt_id)
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Attempt not found"
        )

    # -----------------------------------------------------
    # Result available only after submission
    # -----------------------------------------------------

    if attempt.status != "submitted":
        raise HTTPException(
            status_code=400,
            detail="Exam has not been submitted yet"
        )

    # -----------------------------------------------------
    # Get all questions for this test
    # -----------------------------------------------------

    questions = (
        db.query(Question)
        .filter(Question.test_id == attempt.test_id)
        .all()
    )

    # -----------------------------------------------------
    # Get only this student's answers
    # -----------------------------------------------------

    answers = (
        db.query(Answer)
        .filter(Answer.attempt_id == attempt.id)
        .all()
    )

    # Map question_id -> answer
    answer_map = {
        answer.question_id: answer
        for answer in answers
    }

    # -----------------------------------------------------
    # Counters
    # -----------------------------------------------------

    correct_answers = 0
    wrong_answers = 0
    unanswered_questions = 0

    score = 0
    total_marks = 0

    # =====================================================
    # CHECK EVERY QUESTION
    # =====================================================

    for question in questions:

        # Add question marks to maximum marks
        total_marks += question.marks

        # Get student's answer
        student_answer = answer_map.get(question.id)

        # -------------------------------------------------
        # UNANSWERED
        # -------------------------------------------------

        if not student_answer:
            unanswered_questions += 1
            continue

        # =================================================
        # MCQ
        # =================================================

        if question.question_type == "mcq":

            option = (
                db.query(Option)
                .filter(
                    Option.id == student_answer.option_id,
                    Option.question_id == question.id
                )
                .first()
            )

            # Correct MCQ
            if option and option.is_correct:

                correct_answers += 1

                # + marks
                score += question.marks

            # Wrong MCQ
            else:

                wrong_answers += 1

                # Negative marking
                # -1 for wrong MCQ
                score -= 1

        # =================================================
        # NUMERICAL
        # =================================================

        elif question.question_type == "numerical":

            student_value = student_answer.answer_value
            correct_value = question.correct_answer

            # Correct numerical answer
            if (
                student_value is not None
                and correct_value is not None
                and student_value.strip() == correct_value.strip()
            ):

                correct_answers += 1

                # + marks
                score += question.marks

            # Wrong numerical answer
            else:

                wrong_answers += 1

                # IMPORTANT:
                # Numerical wrong answer has NO negative marking
                score += 0

    # =====================================================
    # FINAL COUNTS
    # =====================================================

    total_questions = len(questions)

    answered_questions = (
        total_questions - unanswered_questions
    )

    # =====================================================
    # PERCENTAGE
    # =====================================================

    percentage = 0

    if total_marks > 0:

        percentage = round(
            (score / total_marks) * 100,
            2
        )

    # =====================================================
    # RESPONSE
    # =====================================================

    return {
        "attempt_id": attempt.id,
        "test_id": attempt.test_id,

        "total_questions": total_questions,
        "answered_questions": answered_questions,
        "unanswered_questions": unanswered_questions,

        "correct_answers": correct_answers,
        "wrong_answers": wrong_answers,

        "score": score,
        "total_marks": total_marks,
        "percentage": percentage,

        "status": attempt.status,
        "submitted_at": attempt.submitted_at
    }