import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000",
})

export async function getTests() {
  const { data } = await api.get("/tests")
  return data
}

export async function getTestQuestions(testId) {
  const { data } = await api.get(`/tests/${testId}/questions`)
  return data
}

export async function createAttempt(testId) {
  const { data } = await api.post("/attempts", { test_id: testId })
  return data
}

export async function getAttempt(attemptId) {
  const { data } = await api.get(`/attempts/${attemptId}`)
  return data
}

export async function saveAnswer(answer) {
  const { data } = await api.post("/answers/save", answer)
  return data
}

export async function submitAnswers(attemptId, answers) {
  const { data } = await api.post("/answers/submit", {
    attempt_id: attemptId,
    answers,
  })
  return data
}

export async function getResult(attemptId) {
  const { data } = await api.get(`/attempts/${attemptId}/result`)
  return data
}

export function getApiError(error, fallback = "Something went wrong") {
  return error?.response?.data?.detail || error?.message || fallback
}
