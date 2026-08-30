import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { getApiError, getResult } from "../api/client"

function Result() {
  const location = useLocation()

  const attemptId = location.state?.attemptId
  const [result, setResult] = useState(location.state?.result || null)
  const [loading, setLoading] = useState(Boolean(attemptId && !result))
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true

    async function loadResult() {
      if (!attemptId || result) {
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
          setError(getApiError(err, "Unable to load result"))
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
  }, [attemptId, result])

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">E</span>
            <span>Exam<span className="text-[#4f6ef7]">ly</span></span>
          </Link>

          <Link
            to="/mock-tests"
            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition"
          >
            ← Back to Tests
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="animate-fade-in-up">
          <span className="tag-blue rounded-full px-3 py-1 text-xs font-semibold">
            Attempt #{attemptId || "-"}
          </span>

          <h1 className="mt-4 text-3xl font-extrabold text-gray-900">
            Exam Result Summary
          </h1>

          <p className="mt-2 text-gray-500">
            Here is your detailed score breakdown.
          </p>
        </div>

        {loading && (
          <div className="mt-8 card p-8 text-center text-gray-500">
            Loading result...
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
            {error}
          </div>
        )}

        {!loading && !error && !result && (
          <div className="mt-8 card p-8 text-center text-gray-500">
            No result available. Submit an exam first.
          </div>
        )}

        {result && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <ResultStatCard title="Score" value={`${result.score}/${result.total_marks}`} icon="🎯" gradient="stat-blue" />
              <ResultStatCard title="Percentage" value={`${result.percentage}%`} icon="📈" gradient="stat-green" />
              <ResultStatCard title="Correct" value={result.correct_answers} icon="✅" gradient="stat-violet" />
              <ResultStatCard title="Wrong" value={result.wrong_answers} icon="❌" gradient="stat-amber" />
            </div>

            <section className="mt-6 card p-7">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Question Breakdown</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <MiniCard label="Total Questions" value={result.total_questions} />
                <MiniCard label="Answered" value={result.answered_questions} color="text-green-600" />
                <MiniCard label="Unanswered" value={result.unanswered_questions} color="text-amber-600" />
              </div>
            </section>

            <div className="mt-10">
              <Link
                to="/dashboard"
                className="btn-blue inline-block px-8 py-3.5 text-sm shadow-md shadow-blue-500/20"
              >
                Go to Dashboard →
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function ResultStatCard({ title, value, icon, gradient }) {
  return (
    <div className={`rounded-2xl p-6 ${gradient} text-white shadow-md`}>
      <span className="text-2xl">{icon}</span>
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
      <p className="mt-1 text-sm font-medium text-white/80">{title}</p>
    </div>
  )
}

function MiniCard({ label, value, color = "text-gray-900" }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 text-center">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
      <p className={`mt-2 text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export default Result
