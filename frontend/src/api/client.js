import axios from "axios"

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000",
})


// =========================================================
// TESTS
// =========================================================

export async function getTests(examType, schoolName) {
  const { data } = await api.get("/tests", {
    params: {
      exam_type: examType,
      ...(schoolName
        ? { school_name: schoolName }
        : {}),
    },
  })

  return data
}

// =========================================================
// TEST QUESTIONS
// =========================================================

export async function getTestQuestions(testId) {
  const { data } = await api.get(
    `/tests/${testId}/questions`
  )

  return data
}


// =========================================================
// STUDENTS
// =========================================================


// =========================================================
// STUDENT LOGIN
// =========================================================
// Student can ONLY login if Admin has already created
// that student in the database.
//
// This endpoint DOES NOT create a student.
// =========================================================

export async function loginStudent(email) {
  const { data } = await api.post(
    "/student/login",
    null,
    {
      params: {
        email: email.trim().toLowerCase(),
      },
    }
  )

  return data
}

// =========================================================
// ADMIN - CREATE STUDENT
// =========================================================
// Only Admin should use this function.
// Do NOT call this from the student login page.
// =========================================================

export async function createStudent(name, email, schoolName) {
  const { data } = await api.post("/admin/students", null, {
    params: {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      school_name: schoolName.trim(),
    },
  })
  return data
}


// =========================================================
// ADMIN - GET ALL STUDENTS
// =========================================================

export async function getStudents() {
  const { data } = await api.get(
    "/admin/students"
  )

  return data
}


// =========================================================
// GET ONE STUDENT
// =========================================================

export async function getStudent(studentId) {
  const { data } = await api.get(
    `/students/${studentId}`
  )

  return data
}

export async function updateStudentStatus(studentId, isActive) {
  const { data } = await api.put(
    `/admin/students/${studentId}/status`,
    null,
    {
      params: {
        is_active: isActive,
      },
    }
  )

  return data
}
// =========================================================
// ATTEMPTS
// =========================================================

export async function createAttempt(
  testId,
  studentId
) {
  if (!studentId) {
    throw new Error(
      "Student login is required before starting the exam."
    )
  }

  const { data } = await api.post(
    "/attempts",
    {
      test_id: testId,
      student_id: studentId,
    }
  )

  return data
}


// =========================================================
// GET ATTEMPT + QUESTIONS
// =========================================================

export async function getAttempt(attemptId) {
  const { data } = await api.get(
    `/attempts/${attemptId}`
  )

  return data
}


// =========================================================
// ANSWERS
// =========================================================


// =========================================================
// SAVE ONE ANSWER
// =========================================================

export async function saveAnswer(answer) {
  const { data } = await api.post(
    "/answers/save",
    answer
  )

  return data
}


// =========================================================
// SUBMIT COMPLETE EXAM
// =========================================================

export async function submitAnswers(
  attemptId,
  answers
) {
  const { data } = await api.post(
    "/answers/submit",
    {
      attempt_id: attemptId,
      answers,
    }
  )

  return data
}


// =========================================================
// RESULT
// =========================================================

export async function getResult(attemptId) {
  const { data } = await api.get(
    `/attempts/${attemptId}/result`
  )

  return data
}


// =========================================================
// API ERROR
// =========================================================

export function getApiError(
  error,
  fallback = "Something went wrong"
) {
  return (
    error?.response?.data?.detail ||
    error?.message ||
    fallback
  )
}