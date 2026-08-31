
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.student import Student
from models.attempt import Attempt
from models.test import Test
from models.question import Question
from models.option import Option
from models.answer import Answer


router = APIRouter()


# =========================================================
# STUDENT DASHBOARD
# =========================================================

@router.get("/students/{student_id}/dashboard")
def get_student_dashboard(
    student_id: int,
    db: Session = Depends(get_db)
):

    # -----------------------------------------------------
    # Find student
    # -----------------------------------------------------

    student = (
        db.query(Student)
        .filter(Student.id == student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    # -----------------------------------------------------
    # Get all attempts of this student
    # -----------------------------------------------------

    attempts = (
        db.query(Attempt)
        .filter(Attempt.student_id == student_id)
        .order_by(Attempt.started_at.desc())
        .all()
    )

    completed_attempts = [
        attempt
        for attempt in attempts
        if attempt.status == "submitted"
    ]

    # -----------------------------------------------------
    # Calculate statistics
    # -----------------------------------------------------

    total_tests = len(attempts)
    completed_tests = len(completed_attempts)

    total_score = 0
    total_marks = 0

    history = []

    # -----------------------------------------------------
    # Calculate every submitted test
    # -----------------------------------------------------

    for attempt in completed_attempts:

        test = (
            db.query(Test)
            .filter(Test.id == attempt.test_id)
            .first()
        )

        questions = (
            db.query(Question)
            .filter(Question.test_id == attempt.test_id)
            .all()
        )

        answers = (
            db.query(Answer)
            .filter(Answer.attempt_id == attempt.id)
            .all()
        )

        answer_map = {
            answer.question_id: answer
            for answer in answers
        }

        score = 0
        test_total_marks = 0
        correct = 0
        wrong = 0
        unanswered = 0

        for question in questions:

            test_total_marks += question.marks

            student_answer = answer_map.get(question.id)

            # Unanswered
            if not student_answer:
                unanswered += 1
                continue

            # MCQ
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
                    correct += 1
                    score += question.marks

                else:
                    wrong += 1
                    score -= 1

            # Numerical
            elif question.question_type == "numerical":

                student_value = student_answer.answer_value
                correct_value = question.correct_answer

                if (
                    student_value is not None
                    and correct_value is not None
                    and student_value.strip() == correct_value.strip()
                ):
                    correct += 1
                    score += question.marks

                else:
                    wrong += 1

        percentage = 0

        if test_total_marks > 0:
            percentage = round(
                (score / test_total_marks) * 100,
                2
            )

        total_score += score
        total_marks += test_total_marks

        history.append({
            "attempt_id": attempt.id,
            "test_id": attempt.test_id,
            "test_title": test.title if test else "Unknown Test",

            "score": score,
            "total_marks": test_total_marks,
            "percentage": percentage,

            "correct_answers": correct,
            "wrong_answers": wrong,
            "unanswered_questions": unanswered,

            "started_at": attempt.started_at,
            "submitted_at": attempt.submitted_at,
            "status": attempt.status
        })

    # -----------------------------------------------------
    # Overall percentage
    # -----------------------------------------------------

    average_percentage = 0

    if total_marks > 0:
        average_percentage = round(
            (total_score / total_marks) * 100,
            2
        )

    # -----------------------------------------------------
    # Response
    # -----------------------------------------------------

    return {
        "student": {
            "id": student.id,
            "name": student.name,
            "email": student.email
        },

        "statistics": {
            "total_tests": total_tests,
            "completed_tests": completed_tests,
            "average_score": total_score,
            "average_percentage": average_percentage
        },

        "history": history
    }