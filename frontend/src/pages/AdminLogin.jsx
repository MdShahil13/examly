import { useState } from "react"
import { useNavigate } from "react-router-dom"

function AdminLogin() {
  const navigate = useNavigate()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  function handleLogin(event) {
    event.preventDefault()
    setError("")

    // Temporary admin login for the Admin Panel foundation.
    // We will replace this with proper backend authentication later.
    if (username === "admin" && password === "admin123") {
      localStorage.setItem(
        "examly_admin",
        JSON.stringify({
          username: "admin",
          role: "admin",
        })
      )

      navigate("/admin/dashboard")
      return
    }

    setError("Invalid admin username or password.")
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc] flex items-center justify-center px-6">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="flex justify-center mb-8">

          <div className="flex items-center gap-2">

            <span className="h-10 w-10 rounded-xl bg-[#4f6ef7] text-white flex items-center justify-center font-black shadow-lg shadow-blue-500/20">
              E
            </span>

            <span className="text-2xl font-bold text-gray-900">
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>

          </div>

        </div>

        {/* Login Card */}
        <div className="card p-8">

          <div className="mb-7">

            <p className="text-sm font-semibold text-[#4f6ef7] uppercase tracking-widest">
              Administration
            </p>

            <h1 className="mt-2 text-2xl font-bold text-gray-900">
              Admin Login
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Sign in to manage your examination platform.
            </p>

          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Username */}
            <div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>

              <input
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter admin username"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                autoComplete="username"
              />

            </div>

            {/* Password */}
            <div>

              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                autoComplete="current-password"
              />

            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Login */}
            <button
              type="submit"
              className="btn-blue w-full py-3.5 text-sm shadow-lg shadow-blue-500/20"
            >
              Login to Admin Panel
            </button>

          </form>

          {/* Temporary credentials notice */}
          <div className="mt-6 rounded-xl bg-blue-50 border border-blue-100 p-4">

            <p className="text-xs font-semibold text-blue-700">
              Development Login
            </p>

            <p className="mt-1 text-xs text-blue-600">
              Username: admin
            </p>

            <p className="text-xs text-blue-600">
              Password: admin123
            </p>

          </div>

        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          Examly Administration Panel
        </p>

      </div>

    </div>
  )
}

export default AdminLogin