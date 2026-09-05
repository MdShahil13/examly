from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models.student import Student


router = APIRouter()


# =========================================================
# ADMIN: CREATE STUDENT
# =========================================================

@router.post("/admin/students")
def create_student(
    name: str,
    email: str,
    school_name: str,
    db: Session = Depends(get_db)
):
    clean_name = name.strip()
    clean_email = email.strip().lower()

    if not clean_name:
        raise HTTPException(
            status_code=400,
            detail="Student name is required"
        )

    if not clean_email:
        raise HTTPException(
            status_code=400,
            detail="Student email is required"
        )
    clean_school_name = school_name.strip()

    if not clean_school_name:
        raise HTTPException(
            status_code=400,
            detail="School name is required"
        )

    # Check duplicate email
    existing_student = (
        db.query(Student)
        .filter(Student.email == clean_email)
        .first()
    )

    if existing_student:
        raise HTTPException(
            status_code=400,
            detail="Student with this email already exists"
        )

    student = Student(
        name=clean_name,
        email=clean_email,
        school_name=clean_school_name,
        is_active=True
    )

    db.add(student)
    db.commit()
    db.refresh(student)

    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "school_name": student.school_name,
        "is_active": student.is_active
    }

# =========================================================
# ADMIN: GET ALL STUDENTS
# =========================================================

@router.get("/admin/students")
def get_students(
    db: Session = Depends(get_db)
):
    students = (
        db.query(Student)
        .order_by(Student.id.desc())
        .all()
    )

    return [
        {
            "id": student.id,
            "name": student.name,
            "email": student.email,
            "school_name": student.school_name,
            "is_active": student.is_active
        }
        for student in students
    ]
@router.put("/admin/students/{student_id}/status")
def update_student_status(
    student_id: int,
    is_active: bool,
    db: Session = Depends(get_db)
):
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

    student.is_active = is_active

    db.commit()
    db.refresh(student)

    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "school_name": student.school_name,
        "is_active": student.is_active
    }

# =========================================================
# GET ONE STUDENT
# =========================================================

@router.get("/students/{student_id}")
def get_student(
    student_id: int,
    db: Session = Depends(get_db)
):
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

    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "school_name": student.school_name,
        "is_active": student.is_active
    }


# =========================================================
# STUDENT LOGIN
# =========================================================
# IMPORTANT:
# This NEVER creates a student.
#
# Student must already exist because Admin created them.
# =========================================================

@router.post("/student/login")
def student_login(
    email: str,
    db: Session = Depends(get_db)
):
    clean_email = email.strip().lower()

    if not clean_email:
        raise HTTPException(
            status_code=400,
            detail="Email is required"
        )

    student = (
        db.query(Student)
        .filter(Student.email == clean_email)
        .first()
    )

    if not student:
        raise HTTPException(
            status_code=404,
            detail="Student not found. Please contact your administrator."
        )
    if not student.is_active:
        raise HTTPException(
            status_code=403,
            detail="Your account is currently inactive. Please contact your administrator."
        )

    return {
        "id": student.id,
        "name": student.name,
        "email": student.email,
        "school_name": student.school_name,
        "is_active": student.is_active
    }