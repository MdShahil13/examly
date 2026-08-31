import { useEffect, useMemo, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  getApiError,
  getAttempt,
  saveAnswer,
  submitAnswers,
} from "../api/client"

function Exam() {
  const location = useLocation()
  const navigate = useNavigate()

  const exam = location.state?.exam || "JEE"
  const subject = location.state?.subject || "General"
  const test = location.state?.test
  const attemptId = location.state?.attemptId

  // =========================================================
  // GET LOGGED-IN STUDENT
  // =========================================================

  const storedStudent = localStorage.getItem("examly_student")

  let student = null

  try {
    student = storedStudent
      ? JSON.parse(storedStudent)
      : null
  } catch {
    student = null
  }

  const studentId = student?.id

  // =========================================================
  // STATE
  // =========================================================

  const [attempt, setAttempt] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(Boolean(attemptId))
  const [savingQuestionId, setSavingQuestionId] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  // =========================================================
  // LOAD ATTEMPT
  // =========================================================

  useEffect(() => {
    let active = true

    async function loadAttempt() {
      // -----------------------------------------------------
      // Check login
      // -----------------------------------------------------

      if (!studentId) {
        if (active) {
          setLoading(false)
          setError(
            "Student login is required. Please login before starting the test."
          )
        }

        return
      }

      // -----------------------------------------------------
      // Check attempt
      // -----------------------------------------------------

      if (!attemptId) {
        if (active) {
          setLoading(false)
          setError(
            "No attempt found. Start the test from instructions."
          )
        }

        return
      }

      try {
        setLoading(true)
        setError("")

        const data = await getAttempt(attemptId)

        if (!active) {
          return
        }

        // ---------------------------------------------------
        // IMPORTANT SECURITY CHECK
        // Attempt must belong to logged-in student
        // ---------------------------------------------------

        if (
          data.student_id === null ||
          Number(data.student_id) !== Number(studentId)
        ) {
          setError(
            "This exam attempt does not belong to the logged-in student."
          )

          setAttempt(null)
          return
        }

        // ---------------------------------------------------
        // Already submitted?
        // ---------------------------------------------------

        if (data.status === "submitted") {
          navigate("/result", {
            replace: true,
            state: {
              exam,
              subject,
              test,
              attemptId,
            },
          })

          return
        }

        setAttempt(data)
      } catch (err) {
        if (active) {
          setError(
            getApiError(
              err,
              "Unable to load exam"
            )
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadAttempt()

    return () => {
      active = false
    }
  }, [
    attemptId,
    studentId,
    navigate,
    exam,
    subject,
    test,
  ])

  // =========================================================
  // QUESTIONS
  // =========================================================

  const questions = attempt?.questions || []

  const question = questions[currentQuestion]

  // =========================================================
  // ANSWER COUNT
  // =========================================================

  const answeredCount = useMemo(
    () =>
      Object.values(answers).filter(
        isAnswerFilled
      ).length,
    [answers]
  )

  // =========================================================
  // SAVE ANSWER
  // =========================================================

  async function persistAnswer(answerPayload) {
    if (!isAnswerFilled(answerPayload)) {
      return
    }

    try {
      setSavingQuestionId(
        answerPayload.question_id
      )

      setError("")

      await saveAnswer(answerPayload)

    } catch (err) {
      setError(
        getApiError(
          err,
          "Unable to save answer"
        )
      )
    } finally {
      setSavingQuestionId(null)
    }
  }

  // =========================================================
  // MCQ ANSWER
  // =========================================================

  function handleMcqAnswer(optionId) {
    if (!question || !attemptId) {
      return
    }

    const answerPayload = {
      attempt_id: attemptId,
      question_id: question.id,
      option_id: optionId,
      answer_value: null,
    }

    setAnswers((current) => ({
      ...current,
      [question.id]: answerPayload,
    }))

    persistAnswer(answerPayload)
  }

  // =========================================================
  // NUMERICAL ANSWER
  // =========================================================

  function handleNumericalChange(value) {
    if (!question || !attemptId) {
      return
    }

    const answerPayload = {
      attempt_id: attemptId,
      question_id: question.id,
      option_id: null,
      answer_value: value,
    }

    setAnswers((current) => ({
      ...current,
      [question.id]: answerPayload,
    }))
  }

  // =========================================================
  // SAVE NUMERICAL ON BLUR
  // =========================================================

  async function handleNumericalBlur() {
    if (!question) {
      return
    }

    const answer = answers[question.id]

    if (!isAnswerFilled(answer)) {
      return
    }

    await persistAnswer(answer)
  }

  // =========================================================
  // SUBMIT EXAM
  // =========================================================

  async function handleSubmit() {
    if (!attemptId) {
      setError("No attempt found.")
      return
    }

    if (!studentId) {
      setError(
        "Student login is required."
      )
      return
    }

    // -------------------------------------------------------
    // Final answers from current state
    // -------------------------------------------------------

    const filledAnswers = Object.values(answers)
      .filter(isAnswerFilled)
      .map(
        ({
          question_id,
          option_id,
          answer_value,
        }) => ({
          question_id,
          option_id,
          answer_value,
        })
      )

    try {
      setSubmitting(true)
      setError("")

      // -----------------------------------------------------
      // Save current numerical answer before submission
      // -----------------------------------------------------

      if (
        question?.question_type ===
        "numerical"
      ) {
        const currentAnswer =
          answers[question.id]

        if (isAnswerFilled(currentAnswer)) {
          await persistAnswer(
            currentAnswer
          )
        }
      }

      // -----------------------------------------------------
      // Submit exam
      // -----------------------------------------------------

      const result = await submitAnswers(
        attemptId,
        filledAnswers
      )

      // -----------------------------------------------------
      // Go to result
      // -----------------------------------------------------

      navigate("/result", {
        replace: true,
        state: {
          exam,
          subject,
          test,
          attemptId,
          result,
        },
      })

    } catch (err) {
      setError(
        getApiError(
          err,
          "Unable to submit exam"
        )
      )
    } finally {
      setSubmitting(false)
    }
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <ExamShell message="Loading exam questions..." />
    )
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error && !question) {
    return (
      <ExamShell message={error}>
        <Link
          to="/mock-tests"
          state={{
            exam,
            subject,
          }}
          className="btn-blue mt-5 inline-block px-6 py-3 text-sm font-semibold"
        >
          Back to Tests
        </Link>
      </ExamShell>
    )
  }

  // =========================================================
  // NO QUESTION
  // =========================================================

  if (!question) {
    return (
      <ExamShell message="No questions found for this attempt." />
    )
  }

  // =========================================================
  // PROGRESS
  // =========================================================

  const progress =
    questions.length > 0
      ? Math.round(
          (answeredCount /
            questions.length) *
            100
        )
      : 0

  // =========================================================
  // UI
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">

        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">

          {/* Logo */}

          <Link
            to="/dashboard"
            className="text-xl font-bold flex items-center gap-2"
          >
            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black">
              E
            </span>

            <span>
              Exam<span className="text-[#4f6ef7]">
                ly
              </span>
            </span>
          </Link>


          {/* Test information */}

          <div className="text-center">

            <p className="font-semibold text-gray-900">
              {test?.title ||
                `${exam} ${subject}`}
            </p>

            <p className="text-xs text-gray-400">
              Question{" "}
              {currentQuestion + 1}{" "}
              of{" "}
              {questions.length}
            </p>

          </div>


          {/* Student + Attempt */}

          <div className="flex items-center gap-3">

            {student && (
              <div className="hidden md:block text-right">

                <p className="text-sm font-semibold text-gray-800">
                  {student.name}
                </p>

                <p className="text-xs text-gray-400">
                  Student ID: {student.id}
                </p>

              </div>
            )}

            <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-600">
              Attempt #{attemptId}
            </div>

          </div>

        </div>


        {/* Progress */}

        <div className="h-1 bg-gray-100">

          <div
            className="h-full bg-[#4f6ef7] transition-all duration-300"
            style={{
              width: `${progress}%`,
            }}
          />

        </div>

      </header>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

        {/* Error */}

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700 text-sm">
            {error}
          </div>
        )}


        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">


          {/* =================================================
              QUESTION
          ================================================= */}

          <section className="card p-8">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <span className="tag-blue rounded-full px-3 py-1 text-xs font-semibold">
                Question{" "}
                {currentQuestion + 1}
              </span>


              <div className="flex items-center gap-2">

                {savingQuestionId && (
                  <span className="text-xs text-gray-400">
                    Saving...
                  </span>
                )}

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-500">
                  {question.question_type ===
                  "mcq"
                    ? "Multiple Choice"
                    : "Numerical"}

                  {" · "}

                  {question.marks} marks
                </span>

              </div>

            </div>


            {/* Question text */}

            <h2 className="mt-8 text-xl font-semibold leading-9 text-gray-900 md:text-2xl">
              {question.question_text}
            </h2>


            {/* =================================================
                MCQ
            ================================================= */}

            {question.question_type ===
              "mcq" && (

              <div className="mt-8 space-y-3">

                {question.options.map(
                  (
                    option,
                    index
                  ) => {

                    const selected =
                      answers[
                        question.id
                      ]?.option_id ===
                      option.id

                    return (

                      <button
                        key={option.id}
                        type="button"
                        onClick={() =>
                          handleMcqAnswer(
                            option.id
                          )
                        }
                        className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-[#4f6ef7] bg-blue-50/80 shadow-sm"
                            : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50"
                        }`}
                      >

                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                            selected
                              ? "bg-[#4f6ef7] text-white"
                              : "bg-gray-100 text-gray-600 border border-gray-200"
                          }`}
                        >
                          {String.fromCharCode(
                            65 + index
                          )}
                        </span>


                        <span
                          className={`text-sm font-medium leading-6 ${
                            selected
                              ? "text-blue-900 font-semibold"
                              : "text-gray-700"
                          }`}
                        >
                          {
                            option.option_text
                          }
                        </span>

                      </button>

                    )
                  }
                )}

              </div>
            )}


            {/* =================================================
                NUMERICAL
            ================================================= */}

            {question.question_type ===
              "numerical" && (

              <div className="mt-8">

                <label
                  htmlFor={`answer-${question.id}`}
                  className="text-sm font-medium text-gray-600"
                >
                  Enter your numerical answer
                </label>


                <input
                  id={`answer-${question.id}`}
                  type="number"
                  value={
                    answers[
                      question.id
                    ]?.answer_value ||
                    ""
                  }
                  onChange={(event) =>
                    handleNumericalChange(
                      event.target.value
                    )
                  }
                  onBlur={
                    handleNumericalBlur
                  }
                  placeholder="Type numerical answer..."
                  className="mt-3 w-full rounded-xl border border-gray-200 bg-white px-5 py-4 text-gray-900 outline-none transition focus:border-[#4f6ef7] focus:ring-2 focus:ring-blue-100"
                />

              </div>
            )}


            {/* =================================================
                NAVIGATION
            ================================================= */}

            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-gray-100 pt-6">

              <button
                type="button"
                disabled={
                  currentQuestion === 0 ||
                  submitting
                }
                onClick={() =>
                  setCurrentQuestion(
                    currentQuestion - 1
                  )
                }
                className="btn-outline px-6 py-3 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>


              {currentQuestion <
              questions.length - 1 ? (

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() =>
                    setCurrentQuestion(
                      currentQuestion + 1
                    )
                  }
                  className="btn-blue px-6 py-3 text-sm disabled:opacity-50"
                >
                  Next →
                </button>

              ) : (

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmit}
                  className="btn-green px-6 py-3 text-sm disabled:opacity-50"
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Exam ✓"}
                </button>

              )}

            </div>

          </section>


          {/* =================================================
              QUESTION PALETTE
          ================================================= */}

          <aside className="h-fit card p-6">

            <div className="flex items-center justify-between">

              <h3 className="font-bold text-gray-900">
                Questions
              </h3>

              <span className="tag-blue rounded-full px-2.5 py-0.5 text-xs font-semibold">
                {answeredCount}/
                {questions.length}
              </span>

            </div>


            {/* Progress */}

            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-100">

              <div
                className="h-full bg-[#4f6ef7] transition-all duration-300"
                style={{
                  width: `${progress}%`,
                }}
              />

            </div>


            {/* Palette */}

            <div className="mt-6 grid grid-cols-4 gap-2">

              {questions.map(
                (item, index) => {

                  const answered =
                    isAnswerFilled(
                      answers[item.id]
                    )

                  const active =
                    currentQuestion ===
                    index

                  return (

                    <button
                      key={item.id}
                      type="button"
                      disabled={submitting}
                      onClick={() =>
                        setCurrentQuestion(
                          index
                        )
                      }
                      className={`h-10 rounded-lg border text-sm font-semibold transition ${
                        active
                          ? "bg-[#4f6ef7] border-[#4f6ef7] text-white shadow-sm"
                          : answered
                            ? "bg-green-50 border-green-200 text-green-700"
                            : "bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                      } disabled:cursor-not-allowed`}
                    >
                      {index + 1}
                    </button>

                  )
                }
              )}

            </div>


            {/* Legend */}

            <div className="mt-6 space-y-2.5 border-t border-gray-100 pt-5 text-xs text-gray-600">

              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded bg-[#4f6ef7]" />
                <span className="font-medium text-gray-800">
                  Current
                </span>
              </div>


              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded bg-green-100 border border-green-300" />
                <span className="font-medium text-green-700">
                  Answered
                </span>
              </div>


              <div className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 rounded bg-white border border-gray-200" />
                <span className="font-medium text-gray-500">
                  Not Answered
                </span>
              </div>

            </div>

          </aside>

        </div>

      </main>

    </div>
  )
}


// =========================================================
// CHECK ANSWER
// =========================================================

function isAnswerFilled(answer) {
  if (!answer) {
    return false
  }

  if (
    answer.option_id !== null &&
    answer.option_id !== undefined
  ) {
    return true
  }

  return (
    String(
      answer.answer_value || ""
    ).trim() !== ""
  )
}


// =========================================================
// EXAM SHELL
// =========================================================

function ExamShell({
  message,
  children,
}) {
  return (

    <div className="flex min-h-screen items-center justify-center bg-[#f8f9fc] px-6 text-gray-900">

      <div className="card w-full max-w-md p-10 text-center">

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 text-2xl">
          📚
        </div>

        <p className="text-gray-600 font-medium">
          {message}
        </p>

        {children}

      </div>

    </div>

  )
}


export default Exam