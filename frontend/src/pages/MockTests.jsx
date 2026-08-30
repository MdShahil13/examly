import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { getApiError, getTestQuestions, getTests } from "../api/client"

function MockTests() {
  const location = useLocation()

  const exam = location.state?.exam || "JEE"
  const subject = location.state?.subject || "Physics"

  const [tests, setTests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    async function loadTests() {
      try {
        setLoading(true)
        setError("")

        const testList = await getTests()
        const testsWithCounts = await Promise.all(
          testList.map(async (test) => {
            try {
              const questions = await getTestQuestions(test.id)
              const totalMarks = questions.reduce(
                (sum, question) => sum + Number(question.marks || 0),
                0,
              )

              return {
                ...test,
                questions: questions.length,
                totalMarks,
              }
            } catch {
              return {
                ...test,
                questions: 0,
                totalMarks: 0,
              }
            }
          }),
        )

        if (active) {
          setTests(testsWithCounts)
        }
      } catch (err) {
        if (active) {
          setError(getApiError(err, "Unable to load tests"))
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
  }, [])

  const isNeet = exam === "NEET"

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">E</span>
            <span>Exam<span className="text-[#4f6ef7]">ly</span></span>
          </Link>

          <Link
            to="/exam-selection"
            state={{ exam }}
            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition"
          >
            ← Back to Subjects
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-6 py-12">

        {/* Header */}
        <div className="animate-fade-in-up">
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isNeet ? "tag-green" : "tag-blue"}`}>
              {exam}
            </span>
            <span className="text-gray-300">/</span>
            <span className="text-sm font-medium text-gray-600">{subject}</span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-gray-900">
            Available Mock Tests
          </h1>

          <p className="mt-1.5 text-gray-500 text-sm">
            Select a test to view instructions and start your timed practice exam.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div className="mt-8 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-6 h-24 animate-pulse bg-white" />
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-700 text-sm">
            {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && tests.length === 0 && (
          <div className="mt-8 card p-12 text-center text-gray-500">
            <p className="text-4xl mb-3">📋</p>
            <p className="font-semibold text-gray-800">No mock tests available</p>
            <p className="text-sm text-gray-400 mt-1">Please create tests in the backend administration area.</p>
          </div>
        )}

        {/* Test List */}
        {!loading && !error && tests.length > 0 && (
          <div className="mt-8 space-y-4">
            {tests.map((test, i) => (
              <div
                key={test.id}
                className="card p-6 flex flex-col gap-5 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-sm shrink-0 mt-0.5 ${isNeet ? "stat-green" : "stat-blue"}`}>
                    #{test.id}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold text-gray-900">{test.title}</h2>
                      <span className="tag-blue rounded-md px-2 py-0.5 text-[11px] font-semibold">Standard Format</span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500 font-medium">
                      <span className="flex items-center gap-1">📝 {test.questions} Questions</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">⭐ {test.totalMarks} Total Marks</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">⏱️ Timed Test</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/instructions"
                  state={{ exam, subject, test }}
                  className={`px-6 py-3 text-center text-sm font-semibold shadow-sm shrink-0 ${isNeet ? "btn-green" : "btn-blue"}`}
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
