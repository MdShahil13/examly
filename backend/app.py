from fastapi import FastAPI
from routes.tests import router as test_router
from routes.questions import router as question_router
from routes.answers import router as answer_router
from routes.attempts import router as attempt_router


app = FastAPI(
    title="Examly API",
    description="Computer-Based Examination Platform",
    version="1.0.0"
)
app.include_router(test_router)
app.include_router(question_router)
app.include_router(answer_router)
app.include_router(attempt_router)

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