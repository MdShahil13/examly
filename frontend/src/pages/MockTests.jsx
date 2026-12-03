
import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { getApiError, getTestQuestions, getTests } from "../api/client"

function MockTests() {
  const location = useLocation()

  const exam = location.state?.exam || "JEE"

  const storedStudent = localStorage.getItem("examly_student")

  let student = null

  try {
    student = storedStudent ? JSON.parse(storedStudent) : null
  } catch {
    student = null
  }

  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    async function loadTests() {
      try {
        setLoading(true)
        setError("")

        const schoolName = student?.school_name?.trim()

        console.log("========== EXAMLY DEBUG ==========")
        console.log("Selected exam:", exam)
        console.log("Logged-in student:", student)
        console.log("Student school:", schoolName)

        const testList = await getTests(exam, schoolName)

        console.log("Tests returned by backend:", testList)

        if (!Array.isArray(testList)) {
          throw new Error("Invalid test list returned by backend.")
        }

        const testsWithCounts = await Promise.all(
          testList.map(async (test) => {
            try {
              const questions = await getTestQuestions(test.id)

              const totalMarks = questions.reduce(
                (sum, question) =>
                  sum + Number(question.marks || 0),
                0
              )

              return {
                ...test,
                questions: questions.length,
                totalMarks,
              }
            } catch (err) {
              console.error(
                `Failed to load questions for test ${test.id}:`,
                err
              )

              return {
                ...test,
                questions: 0,
                totalMarks: 0,
              }
            }
          })
        )

        console.log("Final tests for UI:", testsWithCounts)
        console.log("==================================")

        if (active) {
          setTests(testsWithCounts)
        }

      } catch (err) {
        console.error("Mock tests loading error:", err)

        if (active) {
          setError(
            getApiError(err, "Unable to load tests.")
          )
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadTests()

    return () => {
      active = false
    }
  }, [exam])

  const isNeet = exam === "NEET"

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link to="/" className="text-xl font-bold flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black">
              E
            </span>

            <span>
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>
          </Link>

          <Link
            to="/exam-selection"
            state={{ exam }}
            className="text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            ← Back
          </Link>

        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-6 py-12">

        <div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            isNeet ? "tag-green" : "tag-blue"
          }`}>
            {exam}
          </span>

          <h1 className="mt-4 text-3xl font-extrabold">
            Available Mock Tests
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Select a test to view instructions and start your timed practice exam.
          </p>
        </div>

        {loading && (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="card p-6 h-24 animate-pulse bg-white"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {!loading && !error && tests.length === 0 && (
          <div className="mt-8 card p-12 text-center text-gray-500">
            <p className="text-4xl mb-3">📋</p>

            <p className="font-semibold text-gray-800">
              No {exam} mock tests available
            </p>

            <p className="text-sm text-gray-400 mt-2">
              No matching tests were returned by the backend.
            </p>
          </div>
        )}

        {!loading && !error && tests.length > 0 && (
          <div className="mt-8 space-y-4">

            {tests.map((test) => (
              <div
                key={test.id}
                className="card p-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between"
              >

                <div className="flex items-start gap-4">

                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-bold text-white text-sm shrink-0 ${
                    isNeet ? "stat-green" : "stat-blue"
                  }`}>
                    #{test.id}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-gray-900">
                        {test.title}
                      </h2>

                      <span className="tag-blue rounded-md px-2 py-0.5 text-[11px] font-semibold">
                        {test.exam_type}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500 font-medium">
                      <span>📝 {test.questions} Questions</span>
                      <span>•</span>
                      <span>⭐ {test.totalMarks} Total Marks</span>
                      <span>•</span>
                      <span>⏱️ {test.duration_minutes || 30} Minutes</span>
                    </div>

                    <p className="mt-2 text-xs text-gray-400">
                      Subject: {test.subject} | School: {test.school_name}
                    </p>
                  </div>

                </div>

                <Link
                  to="/instructions"
                  state={{ exam, test }}
                  className={`px-6 py-3 text-center text-sm font-semibold shadow-sm shrink-0 ${
                    isNeet ? "btn-green" : "btn-blue"
                  }`}
                >
                  View Instructions →
                </Link>

              </div>
            ))}

          </div>
        )}

      </main>
    </div>
  )
}

export default MockTests
