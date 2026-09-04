import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { getApiError } from "../api/client"

function AdminResults() {
  const navigate = useNavigate()

  const admin = JSON.parse(
    localStorage.getItem("examly_admin") || "null"
  )

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")

  useEffect(() => {
    if (!admin) {
      navigate("/admin/login")
      return
    }

    loadResults()
  }, [])

  async function loadResults() {
    try {
      setLoading(true)
      setError("")

      const response = await fetch(
        "http://localhost:8000/admin/results"
      )

      if (!response.ok) {
        const data = await response.json()
        throw new Error(
          data.detail || "Failed to load results."
        )
      }

      const data = await response.json()

      setResults(data)
    } catch (error) {
      console.error("Failed to load results:", error)

      setError(
        getApiError(
          error,
          "Unable to load results."
        )
      )
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem("examly_admin")
    navigate("/admin/login")
  }

  const filteredResults = results.filter((result) => {
    const searchText = search.trim().toLowerCase()

    if (!searchText) {
      return true
    }

    return (
      result.student_name
        ?.toLowerCase()
        .includes(searchText) ||

      result.student_email
        ?.toLowerCase()
        .includes(searchText) ||

      result.test_title
        ?.toLowerCase()
        .includes(searchText) ||

      String(result.student_id).includes(searchText) ||

      String(result.test_id).includes(searchText)
    )
  })

  if (!admin) {
    return null
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc]">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">

        <div className="flex items-center justify-between px-6 py-4">

          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="flex items-center gap-2"
          >

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#4f6ef7] text-sm font-black text-white shadow-md shadow-blue-500/20">
              E
            </span>

            <span className="text-xl font-bold text-gray-900">
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>

            <span className="ml-2 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#4f6ef7]">
              Admin
            </span>

          </button>

          <div className="flex items-center gap-4">

            <div className="hidden text-right sm:block">

              <p className="text-sm font-semibold text-gray-800">
                Administrator
              </p>

              <p className="text-xs text-gray-400">
                {admin.username}
              </p>

            </div>

            <button
              onClick={handleLogout}
              className="btn-outline px-4 py-2 text-sm"
            >
              Logout
            </button>

          </div>

        </div>

      </nav>


      <div className="flex min-h-[calc(100vh-73px)]">

        {/* ===================================================
            SIDEBAR
        =================================================== */}

        <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white lg:block">

          <div className="p-5">

            <p className="px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
              Management
            </p>

            <nav className="mt-4 space-y-1">

              <SidebarItem
                icon="📊"
                label="Dashboard"
                onClick={() =>
                  navigate("/admin/dashboard")
                }
              />

              <SidebarItem
                icon="👨‍🎓"
                label="Students"
                onClick={() =>
                  navigate("/admin/dashboard")
                }
              />

              <SidebarItem
                icon="📝"
                label="Tests"
                onClick={() =>
                  navigate("/admin/tests")
                }
              />

              <SidebarItem
                icon="❓"
                label="Questions"
              />

              <SidebarItem
                icon="📈"
                label="Results"
                active
              />

            </nav>

            <div className="my-6 border-t border-gray-100" />

            <p className="px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
              System
            </p>

            <nav className="mt-4 space-y-1">

              <SidebarItem
                icon="⚙️"
                label="Settings"
              />

            </nav>

          </div>

        </aside>


        {/* ===================================================
            MAIN
        =================================================== */}

        <main className="flex-1 p-6 lg:p-8">

          <div className="mx-auto max-w-7xl">

            {/* Header */}

            <div className="mb-8">

              <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
                Administration
              </p>

              <h1 className="mt-1 text-3xl font-bold text-gray-900">
                Results
              </h1>

              <p className="mt-2 text-gray-500">
                View submitted examination results.
              </p>

            </div>


            {/* =================================================
                SUMMARY
            ================================================= */}

            <div className="grid gap-5 sm:grid-cols-2">

              <StatCard
                icon="📊"
                title="Total Results"
                value={results.length}
                description="Submitted examinations"
              />

              <StatCard
                icon="🎯"
                title="Average Score"
                value={
                  results.length === 0
                    ? "0%"
                    : `${(
                        results.reduce(
                          (sum, result) =>
                            sum +
                            Number(
                              result.percentage || 0
                            ),
                          0
                        ) / results.length
                      ).toFixed(2)}%`
                }
                description="Across all submitted exams"
              />

            </div>


            {/* =================================================
                SEARCH
            ================================================= */}

            <div className="mt-8">

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search by student, email, test or ID..."
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
              />

            </div>


            {/* =================================================
                ERROR
            ================================================= */}

            {error && (

              <div className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>

            )}


            {/* =================================================
                RESULTS TABLE
            ================================================= */}

            <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              {loading ? (

                <div className="px-6 py-14 text-center">

                  <p className="text-sm text-gray-500">
                    Loading results...
                  </p>

                </div>

              ) : filteredResults.length === 0 ? (

                <div className="px-6 py-14 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                    📊
                  </div>

                  <h3 className="mt-4 font-bold text-gray-900">
                    {search
                      ? "No results found"
                      : "No submitted results yet"}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {search
                      ? "Try a different search."
                      : "Submitted examinations will appear here."}
                  </p>

                </div>

              ) : (

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[1100px]">

                    <thead>

                      <tr className="border-b border-gray-100 bg-gray-50">

                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Student
                        </th>

                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Test
                        </th>

                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Score
                        </th>

                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Percentage
                        </th>

                        <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Correct
                        </th>

                        <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Wrong
                        </th>

                        <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Unanswered
                        </th>

                        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Submitted
                        </th>

                        <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Action
                        </th>

                      </tr>

                    </thead>


                    <tbody>

                      {filteredResults.map((result) => (

                        <tr
                          key={result.attempt_id}
                          className="border-b border-gray-50 transition last:border-b-0 hover:bg-gray-50/70"
                        >

                          {/* Student */}

                          <td className="px-5 py-4">

                            <div className="flex items-center gap-3">

                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-[#4f6ef7]">
                                {result.student_name
                                  ?.charAt(0)
                                  ?.toUpperCase() || "?"}
                              </div>

                              <div>

                                <p className="font-semibold text-gray-900">
                                  {result.student_name ||
                                    "Unknown"}
                                </p>

                                <p className="text-xs text-gray-400">
                                  #{result.student_id}
                                </p>

                              </div>

                            </div>

                          </td>


                          {/* Test */}

                          <td className="px-5 py-4">

                            <p className="font-semibold text-gray-800">
                              {result.test_title ||
                                "Unknown Test"}
                            </p>

                            <p className="text-xs text-gray-400">
                              Test #{result.test_id}
                            </p>

                          </td>


                          {/* Score */}

                          <td className="px-5 py-4">

                            <span className="font-bold text-gray-900">
                              {result.score}
                            </span>

                            <span className="text-gray-400">
                              {" "}
                              / {result.total_marks}
                            </span>

                          </td>


                          {/* Percentage */}

                          <td className="px-5 py-4">

                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                Number(result.percentage) >= 75
                                  ? "bg-green-50 text-green-700"
                                  : Number(result.percentage) >= 40
                                    ? "bg-yellow-50 text-yellow-700"
                                    : "bg-red-50 text-red-700"
                              }`}
                            >
                              {result.percentage}%
                            </span>

                          </td>


                          {/* Correct */}

                          <td className="px-5 py-4 text-center">

                            <span className="font-semibold text-green-600">
                              {result.correct_answers}
                            </span>

                          </td>


                          {/* Wrong */}

                          <td className="px-5 py-4 text-center">

                            <span className="font-semibold text-red-600">
                              {result.wrong_answers}
                            </span>

                          </td>


                          {/* Unanswered */}

                          <td className="px-5 py-4 text-center">

                            <span className="font-semibold text-gray-500">
                              {result.unanswered_questions}
                            </span>

                          </td>


                          {/* Submitted */}

                          <td className="px-5 py-4">

                            <p className="text-sm text-gray-600">
                              {formatDate(
                                result.submitted_at
                              )}
                            </p>

                          </td>


                          {/* Action */}

                          <td className="px-5 py-4 text-right">

                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `/admin/results/${result.attempt_id}`
                                )
                              }
                              className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#4f6ef7]"
                            >
                              View
                            </button>

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                </div>

              )}

            </div>

          </div>

        </main>

      </div>

    </div>
  )
}


// =========================================================
// SIDEBAR ITEM
// =========================================================

function SidebarItem({
  icon,
  label,
  active = false,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
        active
          ? "bg-blue-50 text-[#4f6ef7]"
          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <span className="text-base">
        {icon}
      </span>

      {label}
    </button>
  )
}


// =========================================================
// STAT CARD
// =========================================================

function StatCard({
  icon,
  title,
  value,
  description,
}) {
  return (
    <div className="card p-6">

      <div className="flex items-start justify-between">

        <div>

          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <p className="mt-2 text-3xl font-extrabold text-gray-900">
            {value}
          </p>

        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
          {icon}
        </div>

      </div>

      <p className="mt-4 text-xs text-gray-400">
        {description}
      </p>

    </div>
  )
}


// =========================================================
// DATE FORMATTER
// =========================================================

function formatDate(dateString) {
  if (!dateString) {
    return "-"
  }

  const date = new Date(dateString)

  if (Number.isNaN(date.getTime())) {
    return dateString
  }

  return date.toLocaleString()
}


export default AdminResults