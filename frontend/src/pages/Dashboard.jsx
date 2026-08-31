import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { getApiError } from "../api/client"

function Dashboard() {
  const navigate = useNavigate()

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

  // =========================================================
  // STATE
  // =========================================================

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  // =========================================================
  // PROTECT DASHBOARD
  // =========================================================

  if (!student?.id) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center px-6">
        <div className="card p-8 max-w-md w-full text-center">

          <div className="mx-auto h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-2xl">
            🎓
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Student Login Required
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Please login using the email registered by your school.
          </p>

          <button
            onClick={() => navigate("/login")}
            className="btn-blue mt-6 w-full py-3 text-sm font-semibold"
          >
            Go to Student Login →
          </button>

        </div>
      </div>
    )
  }

  // =========================================================
  // LOAD DASHBOARD
  // =========================================================

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError("")

        const response = await fetch(
          `http://127.0.0.1:8000/students/${student.id}/dashboard`
        )

        if (!response.ok) {
          throw new Error(
            `Failed to load dashboard (${response.status})`
          )
        }

        const data = await response.json()

        if (active) {
          setDashboard(data)
        }

      } catch (err) {

        console.error("Dashboard error:", err)

        if (active) {
          setError(
            getApiError(
              err,
              "Unable to load dashboard."
            )
          )
        }

      } finally {

        if (active) {
          setLoading(false)
        }

      }
    }

    loadDashboard()

    return () => {
      active = false
    }

  }, [student.id])


  // =========================================================
  // LOGOUT
  // =========================================================

  function handleLogout() {
    localStorage.removeItem("examly_student")
    localStorage.removeItem("student_id")

    navigate("/login", {
      replace: true,
    })
  }


  // =========================================================
  // STUDENT INFORMATION
  // =========================================================

  const studentName =
    student.name ||
    dashboard?.student?.name ||
    "Student"

  const firstName =
    studentName.trim().split(" ")[0] || "Student"

  const initial =
    studentName.trim().charAt(0).toUpperCase() || "S"


  // =========================================================
  // DASHBOARD STATISTICS
  // =========================================================

  const statistics =
    dashboard?.statistics || {}

  const history =
    dashboard?.history || []


  const testsAttempted =
    Number(statistics.completed_tests ?? 0)


  const averagePercentage =
    Number(statistics.average_percentage ?? 0)


  // Best score from completed tests
  const bestScore =
    history.length > 0
      ? Math.max(
          ...history.map(
            (item) => Number(item.percentage ?? 0)
          )
        )
      : 0


  // Questions solved
  const questionsSolved =
    history.reduce(
      (total, item) =>
        total +
        Number(item.correct_answers ?? 0) +
        Number(item.wrong_answers ?? 0),
      0
    )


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
              className="text-xl font-bold tracking-tight flex items-center gap-2"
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


        <main className="mx-auto max-w-7xl px-6 py-16">

          <div className="animate-pulse">

            <div className="h-4 w-32 bg-gray-200 rounded" />

            <div className="mt-4 h-10 w-72 bg-gray-200 rounded" />

            <div className="mt-3 h-5 w-96 max-w-full bg-gray-200 rounded" />


            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              {[1, 2, 3, 4].map((item) => (

                <div
                  key={item}
                  className="h-36 rounded-2xl bg-gray-200"
                />

              ))}

            </div>

          </div>


          <p className="mt-8 text-center text-sm text-gray-400">
            Loading your dashboard...
          </p>

        </main>

      </div>
    )
  }


  // =========================================================
  // ERROR
  // =========================================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

        <nav className="bg-white border-b border-gray-100">

          <div className="mx-auto max-w-7xl px-6 py-4">

            <Link
              to="/"
              className="text-xl font-bold tracking-tight flex items-center gap-2"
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

            <h1 className="mt-4 text-xl font-bold text-gray-900">
              Unable to Load Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-blue mt-6 px-6 py-3 text-sm font-semibold"
            >
              Try Again
            </button>

          </div>

        </main>

      </div>
    )
  }


  // =========================================================
  // MAIN DASHBOARD
  // =========================================================

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          {/* Logo */}

          <Link
            to="/"
            className="text-xl font-bold tracking-tight flex items-center gap-2"
          >

            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">
              E
            </span>

            <span>
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>

          </Link>


          {/* Student */}

          <div className="flex items-center gap-4">

            <div className="hidden sm:block text-right">

              <p className="text-sm font-semibold text-gray-800">
                {studentName}
              </p>

              <p className="text-xs text-gray-400">
                {student.email}
              </p>

            </div>


            <div
              className="h-10 w-10 rounded-full stat-blue flex items-center justify-center text-white font-bold text-sm shadow-sm"
              title={studentName}
            >
              {initial}
            </div>


            <button
              onClick={handleLogout}
              className="text-sm font-medium text-gray-400 hover:text-rose-600 transition"
            >
              Logout
            </button>

          </div>

        </div>

      </nav>


      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto max-w-7xl px-6 py-10">


        {/* ===================================================
            WELCOME
        =================================================== */}

        <div className="animate-fade-in-up">

          <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
            Welcome back
          </p>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">

            Hello, {firstName}! 👋

          </h1>

          <p className="mt-2 text-gray-500">
            Practice, take mock tests, and track your JEE or NEET preparation.
          </p>

        </div>


        {/* ===================================================
            STUDENT INFO
        =================================================== */}

        <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/60 px-5 py-4">

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

            <div>

              <p className="text-xs font-semibold uppercase tracking-wider text-blue-500">
                Logged in as
              </p>

              <p className="mt-1 font-semibold text-gray-900">
                {studentName}
              </p>

            </div>

            <div className="text-sm text-gray-500">

              Student ID:{" "}

              <span className="font-semibold text-gray-700">
                {student.id}
              </span>

            </div>

          </div>

        </div>


        {/* ===================================================
            REAL STATISTICS
        =================================================== */}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <StatCard
            icon="📝"
            title="Tests Attempted"
            value={testsAttempted}
            gradient="stat-blue"
            delay="delay-100"
          />

          <StatCard
            icon="📈"
            title="Average Score"
            value={`${averagePercentage.toFixed(1)}%`}
            gradient="stat-green"
            delay="delay-200"
          />

          <StatCard
            icon="🏆"
            title="Best Score"
            value={`${bestScore.toFixed(1)}%`}
            gradient="stat-amber"
            delay="delay-300"
          />

          <StatCard
            icon="✅"
            title="Questions Solved"
            value={questionsSolved}
            gradient="stat-violet"
            delay="delay-300"
          />

        </div>


        {/* ===================================================
            TEST HISTORY
        =================================================== */}

        <section className="mt-12">

          <div className="flex items-center justify-between">

            <div>

              <h2 className="text-xl font-bold text-gray-900">
                Test History
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Review your previous completed tests.
              </p>

            </div>

          </div>


          {history.length === 0 ? (

            <div className="mt-5 card p-10 text-center">

              <div className="text-4xl">
                📝
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-900">
                No Tests Completed Yet
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Take your first mock test to start tracking your progress.
              </p>

              <Link
                to="/mock-tests"
                className="btn-blue mt-6 inline-block px-6 py-3 text-sm font-semibold"
              >
                Take a Mock Test →
              </Link>

            </div>

          ) : (

            <div className="mt-5 space-y-4">

              {history.map((item) => (

                <div
                  key={item.attempt_id}
                  className="card p-6"
                >

                  <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">

                    {/* Test information */}

                    <div>

                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Test
                      </p>

                      <h3 className="mt-1 text-lg font-bold text-gray-900">
                        {item.test_title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-400">
                        Attempt #{item.attempt_id}
                      </p>

                    </div>


                    {/* Score */}

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                      <HistoryStat
                        label="Score"
                        value={`${item.score}/${item.total_marks}`}
                      />

                      <HistoryStat
                        label="Percentage"
                        value={`${Number(item.percentage ?? 0).toFixed(1)}%`}
                      />

                      <HistoryStat
                        label="Correct"
                        value={item.correct_answers}
                      />

                      <HistoryStat
                        label="Wrong"
                        value={item.wrong_answers}
                      />

                    </div>


                    {/* View result */}

                    <button
                      onClick={() =>
                        navigate("/result", {
                          state: {
                            attemptId: item.attempt_id,
                          },
                        })
                      }
                      className="btn-outline px-5 py-3 text-sm font-semibold whitespace-nowrap"
                    >
                      View Result →
                    </button>

                  </div>

                </div>

              ))}

            </div>

          )}

        </section>


        {/* ===================================================
            EXAM TRACK
        =================================================== */}

        <section className="mt-12">

          <h2 className="text-xl font-bold text-gray-900">
            Choose Your Exam Track
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Select your target competitive examination.
          </p>


          <div className="mt-5 grid gap-6 md:grid-cols-2">


            {/* =================================================
                JEE
            ================================================= */}

            <div className="card overflow-hidden flex flex-col justify-between">

              <div>

                <div className="h-48 overflow-hidden relative border-b border-gray-100 bg-blue-50">

                  <img
                    src="/assets/jee_prep.jpg"
                    alt="JEE Preparation"
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute top-4 right-4">

                    <span className="tag-blue rounded-full px-3 py-1 text-xs font-semibold shadow-sm">
                      Engineering
                    </span>

                  </div>

                </div>


                <div className="p-7">

                  <div className="flex items-center gap-3">

                    <div className="h-10 w-10 rounded-xl stat-blue flex items-center justify-center text-white font-bold text-xs shadow-sm">
                      JEE
                    </div>

                    <div>

                      <h3 className="text-xl font-bold text-gray-900">
                        JEE Main Preparation
                      </h3>

                      <p className="text-xs text-gray-400">
                        Physics, Chemistry &amp; Mathematics
                      </p>

                    </div>

                  </div>


                  <p className="mt-4 text-gray-500 text-sm leading-6">
                    Full-length mock tests and chapter-wise questions tailored for JEE engineering entrance aspirants.
                  </p>


                  <div className="mt-5 flex gap-2 flex-wrap">

                    {[
                      "Physics",
                      "Chemistry",
                      "Mathematics",
                    ].map((subject) => (

                      <span
                        key={subject}
                        className="tag-blue rounded-full px-3 py-1 text-xs font-medium"
                      >
                        {subject}
                      </span>

                    ))}

                  </div>

                </div>

              </div>


              <div className="px-7 pb-7 pt-2">

                <Link
                  to="/exam-selection"
                  state={{
                    exam: "JEE",
                  }}
                  className="btn-blue block w-full py-3 text-center text-sm shadow-md shadow-blue-500/20"
                >
                  Start JEE Practice →
                </Link>

              </div>

            </div>


            {/* =================================================
                NEET
            ================================================= */}

            <div className="card overflow-hidden flex flex-col justify-between">

              <div>

                <div className="h-48 overflow-hidden relative border-b border-gray-100 bg-green-50">

                  <img
                    src="/assets/neet_prep.jpg"
                    alt="NEET Preparation"
                    className="w-full h-full object-cover"
                  />

                  <div className="absolute top-4 right-4">

                    <span className="tag-green rounded-full px-3 py-1 text-xs font-semibold shadow-sm">
                      Medical
                    </span>

                  </div>

                </div>


                <div className="p-7">

                  <div className="flex items-center gap-3">

                    <div className="h-10 w-10 rounded-xl stat-green flex items-center justify-center text-white font-bold text-xs shadow-sm">
                      NEET
                    </div>

                    <div>

                      <h3 className="text-xl font-bold text-gray-900">
                        NEET Medical Preparation
                      </h3>

                      <p className="text-xs text-gray-400">
                        Physics, Chemistry &amp; Biology
                      </p>

                    </div>

                  </div>


                  <p className="mt-4 text-gray-500 text-sm leading-6">
                    Comprehensive practice modules designed specifically for medical entrance exam success.
                  </p>


                  <div className="mt-5 flex gap-2 flex-wrap">

                    {[
                      "Physics",
                      "Chemistry",
                      "Biology",
                    ].map((subject) => (

                      <span
                        key={subject}
                        className="tag-green rounded-full px-3 py-1 text-xs font-medium"
                      >
                        {subject}
                      </span>

                    ))}

                  </div>

                </div>

              </div>


              <div className="px-7 pb-7 pt-2">

                <Link
                  to="/exam-selection"
                  state={{
                    exam: "NEET",
                  }}
                  className="btn-green block w-full py-3 text-center text-sm shadow-md shadow-green-500/20"
                >
                  Start NEET Practice →
                </Link>

              </div>

            </div>

          </div>

        </section>


        {/* ===================================================
            QUICK PRACTICE
        =================================================== */}

        <section className="mt-14 mb-8">

          <h2 className="text-xl font-bold text-gray-900">
            Quick Practice by Subject
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Improve weak areas with subject-wise practice sessions.
          </p>


          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            <PracticeCard
              icon="⚛️"
              title="Physics"
              sub="JEE & NEET"
              color="text-[#4f6ef7]"
              bg="bg-blue-50"
            />

            <PracticeCard
              icon="🧪"
              title="Chemistry"
              sub="JEE & NEET"
              color="text-violet-600"
              bg="bg-violet-50"
            />

            <PracticeCard
              icon="📐"
              title="Mathematics"
              sub="JEE"
              color="text-amber-600"
              bg="bg-amber-50"
            />

            <PracticeCard
              icon="🧬"
              title="Biology"
              sub="NEET"
              color="text-green-600"
              bg="bg-green-50"
            />

          </div>

        </section>

      </main>

    </div>
  )
}


// =========================================================
// STAT CARD
// =========================================================

function StatCard({
  icon,
  title,
  value,
  gradient,
  delay,
}) {
  return (
    <div
      className={`animate-fade-in-up ${delay} rounded-2xl p-6 ${gradient} text-white shadow-md`}
    >

      <span className="text-2xl">
        {icon}
      </span>

      <p className="mt-3 text-3xl font-extrabold">
        {value}
      </p>

      <p className="mt-1 text-sm font-medium text-white/80">
        {title}
      </p>

    </div>
  )
}


// =========================================================
// HISTORY STAT
// =========================================================

function HistoryStat({
  label,
  value,
}) {
  return (
    <div>

      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold text-gray-900">
        {value}
      </p>

    </div>
  )
}


// =========================================================
// PRACTICE CARD
// =========================================================

function PracticeCard({
  icon,
  title,
  sub,
  color,
  bg,
}) {
  return (
    <div className="card p-5 flex flex-col">

      <div
        className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center text-lg`}
      >
        {icon}
      </div>

      <h3 className="mt-4 font-semibold text-gray-900">
        {title}
      </h3>

      <p className="mt-0.5 text-sm text-gray-400">
        {sub}
      </p>

      <button
        className={`mt-4 text-sm font-semibold ${color} hover:underline text-left`}
      >
        Practice →
      </button>

    </div>
  )
}


export default Dashboard