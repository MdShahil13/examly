import { Link, useLocation } from "react-router-dom"

function ExamSelection() {
  const location = useLocation()
  const exam = location.state?.exam || "JEE"

  const isNeet = exam === "NEET"

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link
            to="/"
            className="text-xl font-bold"
          >
            Exam<span className="text-[#4f6ef7]">ly</span>
          </Link>

          <Link
            to="/dashboard"
            className="text-sm font-medium text-gray-400 hover:text-gray-900 transition"
          >
            ← Dashboard
          </Link>

        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-14">

        {/* Header */}
        <div className="animate-fade-in-up">

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isNeet ? "tag-green" : "tag-blue"
            }`}
          >
            Exam Preparation
          </span>

          <h1 className="mt-4 text-3xl font-extrabold text-gray-900">
            {exam} Preparation
          </h1>

          <p className="mt-2 text-gray-500">
            Practice and attempt available {exam} mock tests.
          </p>

        </div>

        {/* Direct Test Access */}
        <div className="mt-10 max-w-xl">

          <div className="card p-8">

            <div
              className={`h-14 w-14 rounded-xl flex items-center justify-center text-2xl ${
                isNeet
                  ? "bg-green-50 text-green-600"
                  : "bg-blue-50 text-blue-600"
              }`}
            >
              📝
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              {exam} Mock Tests
            </h2>

            <p className="mt-2 text-sm text-gray-500 leading-6">
              View all available {exam} mock tests and start your preparation.
            </p>

            <ul className="mt-5 space-y-2">

              <li className="flex items-center gap-2 text-sm text-gray-500">
                <span className="text-green-500 font-bold">✓</span>
                Full mock tests
              </li>

              <li className="flex items-center gap-2 text-sm text-gray-500">
                <span className="text-green-500 font-bold">✓</span>
                Timed examinations
              </li>

              <li className="flex items-center gap-2 text-sm text-gray-500">
                <span className="text-green-500 font-bold">✓</span>
                Performance tracking
              </li>

            </ul>

            <Link
              to="/mock-tests"
              state={{ exam }}
              className={`mt-7 block px-5 py-3 text-center text-[15px] ${
                isNeet ? "btn-green" : "btn-blue"
              }`}
            >
              View {exam} Mock Tests →
            </Link>

          </div>

        </div>

      </main>
    </div>
  )
}

export default ExamSelection