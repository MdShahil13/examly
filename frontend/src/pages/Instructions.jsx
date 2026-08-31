import { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
  createAttempt,
  getApiError,
  getTestQuestions,
} from "../api/client"

function Instructions() {
  const location = useLocation()
  const navigate = useNavigate()

  const exam = location.state?.exam || "JEE"
  const subject = location.state?.subject || "Physics"
  const test = location.state?.test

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

  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(Boolean(test?.id))
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState("")

  // =========================================================
  // LOAD QUESTIONS
  // =========================================================

  useEffect(() => {
    let active = true

    async function loadQuestions() {
      if (!test?.id) {
        return
      }

      try {
        setLoading(true)
        setError("")

        const data = await getTestQuestions(test.id)

        if (active) {
          setQuestions(data)
        }
      } catch (err) {
        if (active) {
          setError(
            getApiError(
              err,
              "Unable to load test details"
            )
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadQuestions()

    return () => {
      active = false
    }
  }, [test?.id])

  // =========================================================
  // TOTAL MARKS
  // =========================================================

  const totalMarks = questions.reduce(
    (sum, question) =>
      sum + Number(question.marks || 0),
    0
  )

  // =========================================================
  // START TEST
  // =========================================================

  async function handleStart() {
    // -------------------------------------------------------
    // Test validation
    // -------------------------------------------------------

    if (!test?.id) {
      setError(
        "Select a test before starting an exam."
      )
      return
    }

    // -------------------------------------------------------
    // Student validation
    // -------------------------------------------------------

    if (!studentId) {
      setError(
        "Student login is required. Please login before starting the test."
      )
      return
    }

    try {
      setStarting(true)
      setError("")

      // -----------------------------------------------------
      // IMPORTANT:
      // Send BOTH test ID and logged-in student ID
      // -----------------------------------------------------

      const attempt = await createAttempt(
        test.id,
        studentId
      )

      // -----------------------------------------------------
      // Go to exam
      // -----------------------------------------------------

      navigate("/exam", {
        state: {
          exam,
          subject,
          test,
          attemptId: attempt.id,
          studentId: studentId,
          student: student,
        },
      })
    } catch (err) {
      setError(
        getApiError(
          err,
          "Unable to start the test"
        )
      )
    } finally {
      setStarting(false)
    }
  }

  // =========================================================
  // EXAM STYLE
  // =========================================================

  const isNeet = exam === "NEET"

  // =========================================================
  // UI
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

          <div className="flex items-center gap-4">

            {student && (
              <span className="hidden sm:block text-sm text-gray-500">
                👤 {student.name}
              </span>
            )}

            <Link
              to="/mock-tests"
              state={{ exam, subject }}
              className="text-sm font-medium text-gray-500 hover:text-gray-900 transition"
            >
              ← Back to Tests
            </Link>

          </div>

        </div>

      </nav>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto max-w-5xl px-6 py-12">

        {/* Header */}

        <div className="text-center animate-fade-in-up">

          <span
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              isNeet
                ? "tag-green"
                : "tag-blue"
            }`}
          >
            {exam} / {subject}
          </span>

          <h1 className="mt-5 text-3xl font-extrabold text-gray-900 md:text-4xl">
            {test?.title || "Select a Test"}
          </h1>

          <p className="mt-2 text-gray-500">
            Read the instructions carefully before starting your test.
          </p>

        </div>


        {/* =====================================================
            STUDENT INFORMATION
        ===================================================== */}

        {student && (
          <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">

            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                  Logged in student
                </p>

                <p className="mt-1 font-bold text-gray-900">
                  {student.name}
                </p>

                <p className="text-sm text-gray-500">
                  {student.email}
                </p>
              </div>

              <div className="text-sm text-blue-700">
                Student ID:{" "}
                <span className="font-bold">
                  {student.id}
                </span>
              </div>

            </div>

          </div>
        )}


        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
            {error}
          </div>
        )}


        {/* =====================================================
            TEST INFORMATION
        ===================================================== */}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">

          <InfoCard
            title="Questions"
            value={
              loading
                ? "..."
                : questions.length
            }
            icon="📝"
          />

          <InfoCard
            title="Total Marks"
            value={
              loading
                ? "..."
                : totalMarks
            }
            icon="⭐"
          />

          <InfoCard
            title="Question Types"
            value="MCQ + Numerical"
            icon="🎯"
          />

        </div>


        {/* =====================================================
            MARKING SCHEME
        ===================================================== */}

        <section className="mt-8 card p-8">

          <h2 className="text-xl font-bold text-gray-900">
            Marking Scheme
          </h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">

            <MarkCard
              label="Correct MCQ"
              value="+ question marks"
              tag="tag-green"
            />

            <MarkCard
              label="Wrong MCQ"
              value="−1 mark"
              tag="tag-rose"
            />

            <MarkCard
              label="Wrong Numerical"
              value="No penalty"
              tag="tag-blue"
            />

          </div>

        </section>


        {/* =====================================================
            INSTRUCTIONS
        ===================================================== */}

        <section className="mt-6 card p-8">

          <h2 className="text-xl font-bold text-gray-900">
            Test Instructions
          </h2>

          <div className="mt-5 space-y-4">

            <Instruction number="1">
              Read every question carefully before selecting your answer.
            </Instruction>

            <Instruction number="2">
              MCQ answers are saved as option selections, numerical answers are typed values.
            </Instruction>

            <Instruction number="3">
              Navigate between questions using the question palette sidebar.
            </Instruction>

            <Instruction number="4">
              Once submitted, answers cannot be changed.
            </Instruction>

          </div>

        </section>


        {/* =====================================================
            BEFORE START
        ===================================================== */}

        <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-6">

          <h3 className="font-semibold text-amber-900 flex items-center gap-2">

            <span>⚡</span>

            Before you start

          </h3>

          <ul className="mt-3 space-y-1.5 text-sm text-amber-800/80">

            <li>
              • Ensure a stable internet connection and charged battery.
            </li>

            <li>
              • Avoid refreshing the browser window during the test.
            </li>

            <li>
              • Verify all answered questions in the sidebar palette before submitting.
            </li>

          </ul>

        </section>


        {/* =====================================================
            BUTTONS
        ===================================================== */}

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            to="/mock-tests"
            state={{ exam, subject }}
            className="btn-outline px-8 py-3.5 text-center text-sm"
          >
            Go Back
          </Link>

          <button
            type="button"
            disabled={
              starting ||
              loading ||
              !test?.id ||
              questions.length === 0 ||
              !studentId
            }
            onClick={handleStart}
            className={`px-8 py-3.5 text-center text-sm font-semibold text-white shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${
              isNeet
                ? "btn-green shadow-green-500/20"
                : "btn-blue shadow-blue-500/20"
            }`}
          >
            {starting
              ? "Starting..."
              : "Start Test →"}
          </button>

        </div>

      </main>

    </div>
  )
}


// =========================================================
// INFO CARD
// =========================================================

function InfoCard({
  title,
  value,
  icon,
}) {
  return (
    <div className="card p-6 text-center">

      <span className="text-2xl">
        {icon}
      </span>

      <p className="mt-2 text-2xl font-extrabold text-gray-900">
        {value}
      </p>

      <p className="mt-0.5 text-xs font-medium text-gray-400 uppercase tracking-wider">
        {title}
      </p>

    </div>
  )
}


// =========================================================
// MARK CARD
// =========================================================

function MarkCard({
  label,
  value,
  tag,
}) {
  return (
    <div className={`rounded-xl p-5 ${tag}`}>

      <p className="text-xs font-semibold uppercase tracking-wider">
        {label}
      </p>

      <p className="mt-2 text-xl font-bold">
        {value}
      </p>

    </div>
  )
}


// =========================================================
// INSTRUCTION
// =========================================================

function Instruction({
  number,
  children,
}) {
  return (
    <div className="flex gap-4 items-start">

      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#4f6ef7] text-xs font-bold border border-blue-200">
        {number}
      </div>

      <p className="text-gray-700 text-sm leading-6 pt-0.5">
        {children}
      </p>

    </div>
  )
}


export default Instructions