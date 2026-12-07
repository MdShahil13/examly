import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { getApiError, getResult } from "../api/client"

function Result() {
  const location = useLocation()
  const navigate = useNavigate()

  const attemptId = location.state?.attemptId

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // =========================================================
  // LOGGED-IN STUDENT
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

  // =========================================================
  // LOAD RESULT
  // =========================================================

  useEffect(() => {
    let active = true

    async function loadResult() {
      if (!attemptId) {
        if (active) {
          setError("Result information is missing.")
          setLoading(false)
        }
        return
      }

      try {
        setLoading(true)
        setError("")

        const data = await getResult(attemptId)

        if (active) {
          setResult(data)
        }
      } catch (err) {
        if (active) {
          setError(
            getApiError(
              err,
              "Unable to load exam result."
            )
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadResult()

    return () => {
      active = false
    }
  }, [attemptId])

  // =========================================================
  // PROTECT RESULT PAGE
  // =========================================================

  if (!attemptId) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center px-6">
        <div className="card max-w-md w-full p-8 text-center">
          <div className="text-4xl">⚠️</div>

          <h1 className="mt-4 text-xl font-bold text-gray-900">
            Result Not Found
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Please complete an exam before viewing the result.
          </p>

          <Link
            to="/dashboard"
            className="btn-blue mt-6 inline-block px-6 py-3 text-sm font-semibold"
          >
            Go to Dashboard →
          </Link>
        </div>
      </div>
    )
  }

  // =========================================================
  // LOADING
  // =========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

        <nav className="bg-white border-b border-gray-100">
          <div className="mx-auto max-w-7xl px-6 py-4">
            <Link
              to="/"
              className="text-xl font-bold flex items-center gap-2"
            >
              <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black">
                E
              </span>

              <span>
                Exam<span className="text-[#4f6ef7]">ly</span>
              </span>
            </Link>
          </div>
        </nav>

        <main className="mx-auto max-w-5xl px-6 py-20 text-center">

          <div className="animate-pulse">

            <div className="mx-auto h-5 w-28 rounded bg-gray-200" />

            <div className="mx-auto mt-5 h-10 w-64 rounded bg-gray-200" />

            <div className="mx-auto mt-3 h-5 w-96 max-w-full rounded bg-gray-200" />

            <div className="mt-10 grid gap-4 sm:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-40 rounded-2xl bg-gray-200"
                />
              ))}
            </div>

          </div>

          <p className="mt-8 text-sm text-gray-400">
            Loading your result...
          </p>

        </main>
      </div>
    )
  }

  // =========================================================
  // ERROR
  // =========================================================

  if (error || !result) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

        <nav className="bg-white border-b border-gray-100">
          <div className="mx-auto max-w-7xl px-6 py-4">

            <Link
              to="/"
              className="text-xl font-bold flex items-center gap-2"
            >
              <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black">
                E
              </span>

              <span>
                Exam<span className="text-[#4f6ef7]">ly</span>
              </span>
            </Link>

          </div>
        </nav>

        <main className="mx-auto max-w-md px-6 py-20">

          <div className="card p-8 text-center">

            <div className="text-4xl">
              ❌
            </div>

            <h1 className="mt-4 text-xl font-bold">
              Unable to Load Result
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {error || "Result data is unavailable."}
            </p>

            <div className="mt-6 flex gap-3 justify-center">

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="btn-blue px-5 py-3 text-sm font-semibold"
              >
                Try Again
              </button>

              <Link
                to="/dashboard"
                className="btn-outline px-5 py-3 text-sm font-semibold"
              >
                Dashboard
              </Link>

            </div>

          </div>

        </main>

      </div>
    )
  }

  // =========================================================
  // RESULT VALUES
  // =========================================================

  const score = Number(
    result.score ??
    result.total_score ??
    0
  )

  const totalMarks = Number(
    result.total_marks ??
    result.max_marks ??
    0
  )

  const percentage =
    result.percentage !== undefined
      ? Number(result.percentage)
      : totalMarks > 0
        ? (score / totalMarks) * 100
        : 0

  const correct = Number(
    result.correct_answers ??
    result.correct ??
    0
  )

  const wrong = Number(
    result.wrong_answers ??
    result.wrong ??
    0
  )

  const unanswered = Number(
    result.unanswered ??
    result.unanswered_questions ??
    0
  )

  // =========================================================
  // QUESTION REVIEW
  // =========================================================

  const questionResults =
    result.questions ||
    result.question_results ||
    result.answers ||
    []

  // =========================================================
  // STUDENT NAME
  // =========================================================

  const studentName =
    student?.name ||
    result.student_name ||
    "Student"

  const studentInitial =
    studentName
      .trim()
      .charAt(0)
      .toUpperCase() || "S"

  // =========================================================
  // RESULT
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link
            to="/"
            className="text-xl font-bold flex items-center gap-2"
          >

            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">
              E
            </span>

            <span>
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>

          </Link>

          <div className="flex items-center gap-3">

            <span className="text-sm text-gray-400 hidden sm:block">
              {studentName}
            </span>

            <div className="h-9 w-9 rounded-full stat-blue flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {studentInitial}
            </div>

          </div>

        </div>

      </nav>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto max-w-5xl px-6 py-10">

        {/* Header */}

        <div className="animate-fade-in-up">

          <span className="tag-blue rounded-full px-4 py-1.5 text-xs font-semibold">
            Attempt #{attemptId}
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-gray-900 md:text-4xl">
            Exam Result
          </h1>

          <p className="mt-2 text-gray-500">
            Here is your complete score and question-wise answer review.
          </p>

        </div>


        {/* =================================================
            SCORE CARDS
        ================================================= */}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <ResultCard
            icon="🎯"
            value={`${score}/${totalMarks}`}
            label="Score"
            gradient="stat-blue"
          />

          <ResultCard
            icon="📈"
            value={`${percentage.toFixed(1)}%`}
            label="Percentage"
            gradient="stat-green"
          />

          <ResultCard
            icon="✅"
            value={correct}
            label="Correct"
            gradient="stat-violet"
          />

          <ResultCard
            icon="❌"
            value={wrong}
            label="Wrong"
            gradient="stat-amber"
          />

        </div>


        {/* =================================================
            QUESTION SUMMARY
        ================================================= */}

        <section className="mt-8 card p-8">

          <h2 className="text-xl font-bold text-gray-900">
            Question Summary
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">

            <SummaryCard
              label="Total Questions"
              value={questionResults.length}
              valueClass="text-gray-900"
            />

            <SummaryCard
              label="Answered"
              value={Math.max(
                questionResults.length - unanswered,
                0
              )}
              valueClass="text-green-600"
            />

            <SummaryCard
              label="Unanswered"
              value={unanswered}
              valueClass="text-amber-600"
            />

          </div>

        </section>


        {/* =================================================
            QUESTION REVIEW
        ================================================= */}

        {questionResults.length > 0 && (

          <section className="mt-8">

            <h2 className="text-xl font-bold text-gray-900">
              Question-wise Review
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Check your answer against the correct answer.
            </p>


            <div className="mt-5 space-y-5">

              {questionResults.map((question, index) => (

                <QuestionReview
                  key={
                    question.question_id ||
                    question.id ||
                    index
                  }
                  question={question}
                  number={index + 1}
                />

              ))}

            </div>

          </section>

        )}


        {/* =================================================
            ACTIONS
        ================================================= */}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">

          <Link
            to="/dashboard"
            className="btn-blue px-7 py-3.5 text-center text-sm font-semibold shadow-md shadow-blue-500/20"
          >
            Go to Dashboard →
          </Link>

          <Link
            to="/mock-tests"
            className="btn-outline px-7 py-3.5 text-center text-sm font-semibold"
          >
            Take Another Test
          </Link>

        </div>

      </main>

    </div>
  )
}


// =========================================================
// RESULT CARD
// =========================================================

function ResultCard({
  icon,
  value,
  label,
  gradient,
}) {
  return (
    <div
      className={`rounded-2xl p-7 ${gradient} text-white shadow-md`}
    >

      <span className="text-2xl">
        {icon}
      </span>

      <p className="mt-4 text-3xl font-extrabold">
        {value}
      </p>

      <p className="mt-1 text-sm font-medium text-white/80">
        {label}
      </p>

    </div>
  )
}


// =========================================================
// SUMMARY CARD
// =========================================================

function SummaryCard({
  label,
  value,
  valueClass,
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-6 text-center">

      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className={`mt-3 text-3xl font-extrabold ${valueClass}`}>
        {value}
      </p>

    </div>
  )
}


// =========================================================
// QUESTION REVIEW
// =========================================================


function QuestionReview({
  question,
  number,
}) {
  const questionText =
    question.question_text ||
    `Question ${number}`

  const questionType =
    String(question.question_type || "mcq").toLowerCase()

  const isNumerical =
    questionType === "numerical"

  const isAnswered =
    question.is_answered === true

  const isCorrect =
    question.is_correct === true

  const studentAnswer =
    question.your_answer

  const correctAnswer =
    question.correct_answer

  // Explanation from backend
  const explanation =
    question.explanation ||
    question.explanation_text ||
    question.question?.explanation ||
    ""

  return (
    <div className="card overflow-hidden">

      {/* Question Header */}

      <div className="flex items-start justify-between gap-4 border-b border-gray-100 bg-gray-50/70 px-6 py-5">

        <div className="flex gap-4">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#4f6ef7] text-sm font-bold">
            {number}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              {isNumerical ? "Numerical" : "MCQ"}
            </p>

            <p className="mt-1 font-semibold text-gray-900 leading-6">
              {questionText}
            </p>
          </div>

        </div>

        <div className="shrink-0">

          {!isAnswered ? (
            <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-700">
              Unanswered
            </span>
          ) : isCorrect ? (
            <span className="rounded-full bg-green-50 border border-green-200 px-3 py-1 text-xs font-semibold text-green-700">
              ✓ Correct
            </span>
          ) : (
            <span className="rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-700">
              ✕ Wrong
            </span>
          )}

        </div>

      </div>

      {/* Answer Area */}

      <div className="grid gap-4 p-6 md:grid-cols-2">

        {/* Your Answer */}

        <div
          className={`rounded-xl border p-5 ${
            !isAnswered
              ? "border-amber-200 bg-amber-50/50"
              : isCorrect
                ? "border-green-200 bg-green-50/50"
                : "border-rose-200 bg-rose-50/50"
          }`}
        >

          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Your Answer
          </p>

          <p className="mt-2 font-semibold text-gray-900">
            {!isAnswered
              ? "Not answered"
              : formatAnswer(studentAnswer)}
          </p>

        </div>

        {/* Correct Answer */}

        <div className="rounded-xl border border-green-200 bg-green-50/50 p-5">

          <p className="text-xs font-semibold uppercase tracking-wider text-green-600">
            Correct Answer
          </p>

          <p className="mt-2 font-semibold text-gray-900">
            {correctAnswer !== null &&
            correctAnswer !== undefined &&
            correctAnswer !== ""
              ? formatAnswer(correctAnswer)
              : "Correct answer not provided"}
          </p>

        </div>

      </div>

      {/* Explanation Section */}

      <div className="px-6 pb-6">

        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-5">

          <div className="flex items-center gap-2">

            <span className="text-xl">💡</span>

            <h3 className="font-bold text-blue-900">
              Explanation
            </h3>

          </div>

          {explanation ? (
            <p className="mt-3 text-sm leading-7 text-gray-700 whitespace-pre-line">
              {explanation}
            </p>
          ) : (
            <p className="mt-3 text-sm text-amber-700">
              Explanation is not available from the server.
            </p>
          )}

        </div>

      </div>

    </div>
  )
}

// =========================================================
// FORMAT ANSWER
// =========================================================

function formatAnswer(answer) {

  if (
    answer === null ||
    answer === undefined ||
    answer === ""
  ) {
    return "Not answered"
  }

  if (typeof answer === "object") {

    if (answer.option_text) {
      return answer.option_text
    }

    if (answer.text) {
      return answer.text
    }

    if (answer.answer) {
      return answer.answer
    }

    return JSON.stringify(answer)
  }

  return String(answer)
}


export default Result
