import os

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv


load_dotenv()


router = APIRouter()


class AdminLoginRequest(BaseModel):
    username: str
    password: str


@router.post("/admin/login")
def admin_login(data: AdminLoginRequest):

    admin_username = os.getenv("ADMIN_USERNAME")
    admin_password = os.getenv("ADMIN_PASSWORD")

    if not admin_username or not admin_password:
        raise HTTPException(
            status_code=500,
            detail="Admin credentials are not configured."
        )

    if (
        data.username != admin_username
        or data.password != admin_password
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid admin username or password."
        )

    return {
        "message": "Admin login successful",
        "username": admin_username,
        "role": "admin"
    }