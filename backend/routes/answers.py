from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from schemas.answer import AnswerSheetCreate, AnswerSaveCreate
from database import get_db
from models.attempt import Attempt
from models.question import Question
from models.option import Option
from models.answer import Answer
from schemas.answer import AnswerSheetCreate

router = APIRouter()
@router.post("/answers/save")
def save_answer(
    answer: AnswerSaveCreate,
    db: Session = Depends(get_db)
):
    # Check attempt
    attempt = (
        db.query(Attempt)
        .filter(Attempt.id == answer.attempt_id)
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Attempt not found"
        )

    # Don't allow answers after submission
    if attempt.status == "submitted":
        raise HTTPException(
            status_code=400,
            detail="Exam already submitted"
        )

    # Check question belongs to this test
    question = (
        db.query(Question)
        .filter(
            Question.id == answer.question_id,
            Question.test_id == attempt.test_id
        )
        .first()
    )

    if not question:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid question: {answer.question_id}"
        )

    # -----------------------------------------
    # MCQ
    # -----------------------------------------

    if question.question_type == "mcq":

        if answer.option_id is None:
            raise HTTPException(
                status_code=400,
                detail="MCQ question requires option_id"
            )

        option = (
            db.query(Option)
            .filter(
                Option.id == answer.option_id,
                Option.question_id == answer.question_id
            )
            .first()
        )

        if not option:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid option for question: {answer.question_id}"
            )

        answer_value = None

    # -----------------------------------------
    # Numerical
    # -----------------------------------------

    elif question.question_type == "numerical":

        if answer.answer_value is None:
            raise HTTPException(
                status_code=400,
                detail="Numerical question requires answer_value"
            )

        answer.option_id = None

    else:

        raise HTTPException(
            status_code=400,
            detail=f"Unknown question type: {question.question_type}"
        )

    # -----------------------------------------
    # Check existing answer
    # -----------------------------------------

    existing_answer = (
        db.query(Answer)
        .filter(
            Answer.attempt_id == answer.attempt_id,
            Answer.question_id == answer.question_id
        )
        .first()
    )

    if existing_answer:

        # Student changed answer
        existing_answer.option_id = answer.option_id
        existing_answer.answer_value = answer.answer_value

        db.commit()
        db.refresh(existing_answer)

        return {
            "message": "Answer updated successfully",
            "attempt_id": existing_answer.attempt_id,
            "question_id": existing_answer.question_id,
            "option_id": existing_answer.option_id,
            "answer_value": existing_answer.answer_value
        }

    # -----------------------------------------
    # Create new answer
    # -----------------------------------------

    new_answer = Answer(
        attempt_id=answer.attempt_id,
        question_id=answer.question_id,
        option_id=answer.option_id,
        answer_value=answer.answer_value
    )

    db.add(new_answer)
    db.commit()
    db.refresh(new_answer)

    return {
        "message": "Answer saved successfully",
        "attempt_id": new_answer.attempt_id,
        "question_id": new_answer.question_id,
        "option_id": new_answer.option_id,
        "answer_value": new_answer.answer_value
    }


@router.post("/answers/submit")
def submit_answers(
    answer_sheet: AnswerSheetCreate,
    db: Session = Depends(get_db)
):
    # -------------------------------------------------
    # 1. Check attempt
    # -------------------------------------------------

    attempt = (
        db.query(Attempt)
        .filter(Attempt.id == answer_sheet.attempt_id)
        .first()
    )

    if not attempt:
        raise HTTPException(
            status_code=404,
            detail="Attempt not found"
        )

    # -------------------------------------------------
    # 2. Check whether exam was already submitted
    # -------------------------------------------------

    if attempt.status == "submitted":
        raise HTTPException(
            status_code=400,
            detail="Exam already submitted"
        )

    # -------------------------------------------------
    # 3. Save / update answers
    # -------------------------------------------------

    for answer in answer_sheet.answers:

        # Check question belongs to this test
        question = (
            db.query(Question)
            .filter(
                Question.id == answer.question_id,
                Question.test_id == attempt.test_id
            )
            .first()
        )

        if not question:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid question: {answer.question_id}"
            )

        # -------------------------------------------------
        # MCQ
        # -------------------------------------------------

        if question.question_type == "mcq":

            # MCQ must have option_id
            if answer.option_id is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"MCQ question {answer.question_id} requires option_id"
                )

            # Check option belongs to question
            option = (
                db.query(Option)
                .filter(
                    Option.id == answer.option_id,
                    Option.question_id == answer.question_id
                )
                .first()
            )

            if not option:
                raise HTTPException(
                    status_code=400,
                    detail=f"Invalid option for question: {answer.question_id}"
                )

        # -------------------------------------------------
        # Numerical
        # -------------------------------------------------

        elif question.question_type == "numerical":

            # Numerical must have answer_value
            if answer.answer_value is None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Numerical question {answer.question_id} requires answer_value"
                )

            # Numerical should not have option_id
            if answer.option_id is not None:
                raise HTTPException(
                    status_code=400,
                    detail=f"Numerical question {answer.question_id} cannot have option_id"
                )

        else:

            raise HTTPException(
                status_code=400,
                detail=f"Unknown question type: {question.question_type}"
            )

        # -------------------------------------------------
        # Check if answer already exists
        # -------------------------------------------------

        existing_answer = (
            db.query(Answer)
            .filter(
                Answer.attempt_id == attempt.id,
                Answer.question_id == answer.question_id
            )
            .first()
        )

        if existing_answer:

            # Student changed their answer
            existing_answer.option_id = answer.option_id
            existing_answer.answer_value = answer.answer_value

        else:

            # Create new answer
            new_answer = Answer(
                attempt_id=attempt.id,
                question_id=answer.question_id,
                option_id=answer.option_id,
                answer_value=answer.answer_value
            )

            db.add(new_answer)

    # Save answers before calculating result
    db.flush()

    # -------------------------------------------------
    # 4. Get ALL questions of the test
    # -------------------------------------------------

    questions = (
        db.query(Question)
        .filter(Question.test_id == attempt.test_id)
        .all()
    )

    total_questions = len(questions)

    # -------------------------------------------------
    # 5. Get student's answers
    # -------------------------------------------------

    student_answers = (
        db.query(Answer)
        .filter(Answer.attempt_id == attempt.id)
        .all()
    )

    # question_id -> Answer
    answer_map = {
        answer.question_id: answer
        for answer in student_answers
    }

    # -------------------------------------------------
    # 6. Calculate final result
    # -------------------------------------------------

    score = 0
    correct_answers = 0
    wrong_answers = 0
    unanswered_questions = 0
    total_marks = 0

    for question in questions:

        total_marks += question.marks

        # ---------------------------------------------
        # Unanswered
        # ---------------------------------------------

        if question.id not in answer_map:

            unanswered_questions += 1

            continue

        student_answer = answer_map[question.id]

        # ---------------------------------------------
        # MCQ scoring
        #
        # Correct = +marks
        # Wrong   = -1
        # ---------------------------------------------

        if question.question_type == "mcq":

            option = (
                db.query(Option)
                .filter(
                    Option.id == student_answer.option_id,
                    Option.question_id == question.id
                )
                .first()
            )

            if option and option.is_correct:

                score += question.marks
                correct_answers += 1

            else:

                score -= 1
                wrong_answers += 1

        # ---------------------------------------------
        # Numerical scoring
        #
        # Correct = +marks
        # Wrong   = 0
        # ---------------------------------------------

        elif question.question_type == "numerical":

            student_value = (
                student_answer.answer_value.strip()
                if student_answer.answer_value
                else ""
            )

            correct_value = (
                question.correct_answer.strip()
                if question.correct_answer
                else ""
            )

            if student_value == correct_value:

                score += question.marks
                correct_answers += 1

            else:

                # No negative marking for numerical
                wrong_answers += 1

    # -------------------------------------------------
    # 7. Calculate percentage
    # -------------------------------------------------

    percentage = 0

    if total_marks > 0:

        percentage = round(
            (score / total_marks) * 100,
            2
        )

    # -------------------------------------------------
    # 8. Mark attempt as submitted
    # -------------------------------------------------

    attempt.status = "submitted"
    attempt.submitted_at = datetime.utcnow()

    db.commit()

    # -------------------------------------------------
    # 9. Return final result
    # -------------------------------------------------

    return {
        "message": "Answer sheet submitted successfully",
        "attempt_id": attempt.id,

        "total_questions": total_questions,
        "answered_questions": len(student_answers),
        "unanswered_questions": unanswered_questions,

        "correct_answers": correct_answers,
        "wrong_answers": wrong_answers,

        "score": score,
        "total_marks": total_marks,
        "percentage": percentage,

        "status": attempt.status,
        "submitted_at": attempt.submitted_at
    }