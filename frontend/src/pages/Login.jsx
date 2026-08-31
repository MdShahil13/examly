import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { getApiError, loginStudent } from "../api/client"

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleLogin(e) {
    e.preventDefault()

    const cleanEmail = email.trim().toLowerCase()

    if (!cleanEmail) {
      setError("Please enter your registered email.")
      return
    }

    try {
      setLoading(true)
      setError("")

      // Backend checks whether this student already exists
      const student = await loginStudent(cleanEmail)

      // Save logged-in student
      localStorage.setItem(
        "examly_student",
        JSON.stringify(student)
      )

      localStorage.setItem(
        "student_id",
        String(student.id)
      )

      // Go to dashboard
      navigate("/dashboard", {
        replace: true,
      })

    } catch (err) {
      setError(
        getApiError(
          err,
          "Student not found. Please use your registered email."
        )
      )
    } finally {
      setLoading(false)
    }
  }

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

          <Link
            to="/"
            className="text-sm font-medium text-gray-500 hover:text-gray-900 transition"
          >
            ← Home
          </Link>

        </div>

      </nav>


      {/* =====================================================
          LOGIN
      ===================================================== */}

      <main className="mx-auto flex min-h-[calc(100vh-73px)] max-w-md items-center px-6 py-12">

        <div className="w-full">

          {/* Header */}

          <div className="text-center animate-fade-in-up">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
              🎓
            </div>

            <h1 className="mt-5 text-3xl font-extrabold text-gray-900">
              Student Login
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Login using the email registered by your school.
            </p>

          </div>


          {/* Login Card */}

          <div className="mt-8 card p-8">

            <form
              onSubmit={handleLogin}
              className="space-y-5"
            >

              {/* Email */}

              <div>

                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Registered Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  autoComplete="email"
                  className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                  disabled={loading}
                />

              </div>


              {/* Error */}

              {error && (

                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </div>

              )}


              {/* Login Button */}

              <button
                type="submit"
                disabled={loading}
                className="btn-blue w-full px-6 py-3.5 text-sm font-semibold shadow-md shadow-blue-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {loading
                  ? "Checking..."
                  : "Login →"}

              </button>

            </form>

          </div>


          {/* Information */}

          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/60 p-4">

            <p className="text-xs leading-5 text-blue-700">

              <span className="font-semibold">
                Important:
              </span>{" "}

              Students cannot create new accounts from this page.
              Your school/admin must register the student before login.

            </p>

          </div>

        </div>

      </main>

    </div>
  )
}

export default Login