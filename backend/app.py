from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routes.tests import router as test_router
from routes.questions import router as question_router
from routes.answers import router as answer_router
from routes.attempts import router as attempt_router
from routes.students import router as student_router
from routes.dashboard import router as dashboard_router
from routes import admin


app = FastAPI(
    title="Examly API",
    description="Computer-Based Examination Platform",
    version="1.0.0"
)


# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://examly-cbt.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(test_router)
app.include_router(question_router)
app.include_router(answer_router)
app.include_router(attempt_router)
app.include_router(student_router)
app.include_router(dashboard_router)
app.include_router(admin.router)


@app.get("/")
def root():
    return {
        "message": "Welcome to Examly API"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Examly"
    }