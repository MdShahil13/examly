from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import random

from database import get_db

from models.test import Test
from models.attempt import Attempt
from models.student import Student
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
    # -----------------------------------------------------
    # Check whether test exists
    # -----------------------------------------------------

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

    # -----------------------------------------------------
    # Check whether student exists
    # -----------------------------------------------------

    if attempt.student_id is None:
        raise HTTPException(
            status_code=400,
            detail="student_id is required"
        )

    student = (
        db.query(Student)
        .filter(Student.id == attempt.student_id)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    # -----------------------------------------------------
    # ONE ATTEMPT PER STUDENT PER TEST
    # -----------------------------------------------------

    existing_attempt = (
        db.query(Attempt)
        .filter(
            Attempt.student_id == attempt.student_id,
            Attempt.test_id == attempt.test_id
        )
        .first()
    )

    if existing_attempt:
        raise HTTPException(
            status_code=400,
            detail="You have already attempted this test."
        )

    # -----------------------------------------------------
    # GET ALL QUESTIONS
    # -----------------------------------------------------

    questions = (
        db.query(Question)
        .filter(Question.test_id == attempt.test_id)
        .all()
    )

    # -----------------------------------------------------
    # CREATE RANDOM QUESTION ORDER
    # -----------------------------------------------------

    question_ids = [
        question.id
        for question in questions
    ]

    random.shuffle(question_ids)

    # -----------------------------------------------------
    # CREATE RANDOM OPTION ORDER
    #
    # Example:
    #
    # {
    #     "1": [3, 1, 4, 2],
    #     "3": [6, 8, 5, 7]
    # }
    #
    # Question ID -> shuffled option IDs
    # -----------------------------------------------------

    option_order = {}

    for question in questions:

        options = (
            db.query(Option)
            .filter(Option.question_id == question.id)
            .all()
        )

        option_ids = [
            option.id
            for option in options
        ]

        random.shuffle(option_ids)

        option_order[str(question.id)] = option_ids

    # -----------------------------------------------------
    # Create attempt
    # -----------------------------------------------------

    new_attempt = Attempt(
        test_id=attempt.test_id,
        student_id=attempt.student_id,
        question_order=question_ids,
        option_order=option_order
    )

    db.add(new_attempt)
    db.commit()
    db.refresh(new_attempt)

    return {
        "id": new_attempt.id,
        "test_id": new_attempt.test_id,
        "student_id": new_attempt.student_id,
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
    # Get questions
    # -----------------------------------------------------

    questions = (
        db.query(Question)
        .filter(Question.test_id == attempt.test_id)
        .all()
    )

    # -----------------------------------------------------
    # Create lookup by question ID
    # -----------------------------------------------------

    question_map = {
        question.id: question
        for question in questions
    }

    # -----------------------------------------------------
    # Use saved random question order
    # -----------------------------------------------------

    ordered_questions = []

    if attempt.question_order:

        for question_id in attempt.question_order:

            question = question_map.get(question_id)

            if question:
                ordered_questions.append(question)

    else:
        # -------------------------------------------------
        # Fallback for old attempts
        # -------------------------------------------------

        ordered_questions = questions

    # -----------------------------------------------------
    # Build response
    # -----------------------------------------------------

    result = []

    for question in ordered_questions:

        options = (
            db.query(Option)
            .filter(Option.question_id == question.id)
            .all()
        )

        # -------------------------------------------------
        # Create lookup by option ID
        # -------------------------------------------------

        option_map = {
            option.id: option
            for option in options
        }

        # -------------------------------------------------
        # Use saved random option order
        # -------------------------------------------------

        ordered_options = []

        if attempt.option_order:

            saved_option_order = (
                attempt.option_order.get(str(question.id), [])
            )

            for option_id in saved_option_order:

                option = option_map.get(option_id)

                if option:
                    ordered_options.append(option)

            # -------------------------------------------------
            # Safety fallback
            # -------------------------------------------------

            if len(ordered_options) != len(options):
                ordered_options = options

        else:
            # -------------------------------------------------
            # Fallback for old attempts
            # -------------------------------------------------

            ordered_options = options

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
                for option in ordered_options
            ]
        })

    return {
        "attempt_id": attempt.id,
        "test_id": attempt.test_id,
        "student_id": attempt.student_id,
        "started_at": attempt.started_at,
        "status": attempt.status,
        "questions": result
    }


# =========================================================
# GET FINAL RESULT + QUESTION REVIEW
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
    # Result only after submission
    # -----------------------------------------------------

    if attempt.status != "submitted":
        raise HTTPException(
            status_code=400,
            detail="Exam has not been submitted yet"
        )

    # -----------------------------------------------------
    # Get questions
    # -----------------------------------------------------

    questions = (
        db.query(Question)
        .filter(Question.test_id == attempt.test_id)
        .all()
    )

    # -----------------------------------------------------
    # Get student's answers
    # -----------------------------------------------------

    answers = (
        db.query(Answer)
        .filter(Answer.attempt_id == attempt.id)
        .all()
    )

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

    question_results = []

    # =====================================================
    # CHECK EVERY QUESTION
    # =====================================================

    for question in questions:

        total_marks += question.marks

        student_answer = answer_map.get(question.id)

        # =================================================
        # UNANSWERED
        # =================================================

        if not student_answer:

            unanswered_questions += 1

            question_results.append({
                "question_id": question.id,
                "question_text": question.question_text,
                "question_type": question.question_type,

                "your_answer": None,
                "correct_answer": None,

                "is_answered": False,
                "is_correct": False,

                "marks": question.marks,
                "marks_obtained": 0
            })

            # -------------------------------------------------
            # Show correct answer for unanswered MCQ
            # -------------------------------------------------

            if question.question_type == "mcq":

                correct_option = (
                    db.query(Option)
                    .filter(
                        Option.question_id == question.id,
                        Option.is_correct == True
                    )
                    .first()
                )

                if correct_option:

                    question_results[-1]["correct_answer"] = {
                        "option_id": correct_option.id,
                        "option_text": correct_option.option_text
                    }

            # -------------------------------------------------
            # Show correct numerical answer
            # -------------------------------------------------

            elif question.question_type == "numerical":

                question_results[-1]["correct_answer"] = (
                    question.correct_answer
                )

            continue

        # =================================================
        # MCQ
        # =================================================

        if question.question_type == "mcq":

            # -------------------------------------------------
            # Student selected option
            # -------------------------------------------------

            selected_option = (
                db.query(Option)
                .filter(
                    Option.id == student_answer.option_id,
                    Option.question_id == question.id
                )
                .first()
            )

            # -------------------------------------------------
            # Correct option
            # -------------------------------------------------

            correct_option = (
                db.query(Option)
                .filter(
                    Option.question_id == question.id,
                    Option.is_correct == True
                )
                .first()
            )

            is_correct = (
                selected_option is not None
                and selected_option.is_correct
            )

            if is_correct:

                correct_answers += 1
                score += question.marks
                marks_obtained = question.marks

            else:

                wrong_answers += 1
                score -= 1
                marks_obtained = -1

            question_results.append({
                "question_id": question.id,
                "question_text": question.question_text,
                "question_type": question.question_type,

                "your_answer": (
                    {
                        "option_id": selected_option.id,
                        "option_text": selected_option.option_text
                    }
                    if selected_option
                    else None
                ),

                "correct_answer": (
                    {
                        "option_id": correct_option.id,
                        "option_text": correct_option.option_text
                    }
                    if correct_option
                    else None
                ),

                "is_answered": True,
                "is_correct": is_correct,

                "marks": question.marks,
                "marks_obtained": marks_obtained
            })

        # =================================================
        # NUMERICAL
        # =================================================

        elif question.question_type == "numerical":

            student_value = student_answer.answer_value
            correct_value = question.correct_answer

            is_correct = (
                student_value is not None
                and correct_value is not None
                and student_value.strip() == correct_value.strip()
            )

            if is_correct:

                correct_answers += 1
                score += question.marks
                marks_obtained = question.marks

            else:

                wrong_answers += 1
                marks_obtained = 0

            question_results.append({
                "question_id": question.id,
                "question_text": question.question_text,
                "question_type": question.question_type,

                "your_answer": student_value,
                "correct_answer": correct_value,

                "is_answered": True,
                "is_correct": is_correct,

                "marks": question.marks,
                "marks_obtained": marks_obtained
            })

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
        "student_id": attempt.student_id,

        "total_questions": total_questions,
        "answered_questions": answered_questions,
        "unanswered_questions": unanswered_questions,

        "correct_answers": correct_answers,
        "wrong_answers": wrong_answers,

        "score": score,
        "total_marks": total_marks,
        "percentage": percentage,

        "status": attempt.status,
        "submitted_at": attempt.submitted_at,

        "question_results": question_results
    }

# =========================================================
# ADMIN — GET ALL RESULTS
# =========================================================

@router.get("/admin/results")
def get_all_results(
    db: Session = Depends(get_db)
):
    attempts = (
        db.query(Attempt)
        .filter(Attempt.status == "submitted")
        .order_by(Attempt.submitted_at.desc())
        .all()
    )

    results = []

    for attempt in attempts:

        student = (
            db.query(Student)
            .filter(Student.id == attempt.student_id)
            .first()
        )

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
        correct_answers = 0
        wrong_answers = 0
        unanswered_questions = 0
        total_marks = 0

        for question in questions:

            total_marks += question.marks

            student_answer = answer_map.get(question.id)

            # -------------------------
            # Unanswered
            # -------------------------

            if not student_answer:
                unanswered_questions += 1
                continue

            # -------------------------
            # MCQ
            # -------------------------

            if question.question_type == "mcq":

                selected_option = (
                    db.query(Option)
                    .filter(
                        Option.id == student_answer.option_id,
                        Option.question_id == question.id
                    )
                    .first()
                )

                if selected_option and selected_option.is_correct:

                    correct_answers += 1
                    score += question.marks

                else:

                    wrong_answers += 1
                    score -= 1

            # -------------------------
            # Numerical
            # -------------------------

            elif question.question_type == "numerical":

                student_value = student_answer.answer_value
                correct_value = question.correct_answer

                is_correct = (
                    student_value is not None
                    and correct_value is not None
                    and student_value.strip() == correct_value.strip()
                )

                if is_correct:

                    correct_answers += 1
                    score += question.marks

                else:

                    wrong_answers += 1

        # -------------------------
        # Percentage
        # -------------------------

        percentage = 0

        if total_marks > 0:
            percentage = round(
                (score / total_marks) * 100,
                2
            )

        results.append({
            "attempt_id": attempt.id,

            "student_id": attempt.student_id,
            "student_name": student.name if student else None,
            "student_email": student.email if student else None,

            "test_id": attempt.test_id,
            "test_title": test.title if test else None,

            "score": score,
            "total_marks": total_marks,
            "percentage": percentage,

            "correct_answers": correct_answers,
            "wrong_answers": wrong_answers,
            "unanswered_questions": unanswered_questions,

            "status": attempt.status,
            "started_at": attempt.started_at,
            "submitted_at": attempt.submitted_at
        })

    return results