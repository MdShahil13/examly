import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  createStudent,
  getStudents,
  getTests,
  getTestQuestions,
  getApiError,
  updateStudentStatus,
} from "../api/client"

function AdminDashboard() {
  const navigate = useNavigate()

  const admin = JSON.parse(
    localStorage.getItem("examly_admin") || "null"
  )

  // =========================================================
  // STUDENTS
  // =========================================================

  const [students, setStudents] = useState([])
  const [loadingStudents, setLoadingStudents] = useState(true)

  // =========================================================
  // TESTS / QUESTIONS STATS
  // =========================================================

  const [testCount, setTestCount] = useState(0)
  const [questionCount, setQuestionCount] = useState(0)
  const [loadingStats, setLoadingStats] = useState(true)

  // =========================================================
  // STUDENT FORM
  // =========================================================

  const [showStudentForm, setShowStudentForm] = useState(false)

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [schoolName, setSchoolName] = useState("")

  const [savingStudent, setSavingStudent] = useState(false)
  const [studentError, setStudentError] = useState("")
  const [studentSuccess, setStudentSuccess] = useState("")

  const [search, setSearch] = useState("")

  // =========================================================
  // LOAD DATA
  // =========================================================

  useEffect(() => {
    if (!admin) {
      navigate("/admin/login")
      return
    }

    loadStudents()
    loadDashboardStats()
  }, [])

  async function loadStudents() {
    try {
      setLoadingStudents(true)

      const data = await getStudents()

      setStudents(data)
    } catch (error) {
      console.error("Failed to load students:", error)
    } finally {
      setLoadingStudents(false)
    }
  }

  async function loadDashboardStats() {
    try {
      setLoadingStats(true)

      // Get all tests
      const tests = await getTests()

      setTestCount(tests.length)

      // Get questions for every test
      let totalQuestions = 0

      for (const test of tests) {
        try {
          const questions = await getTestQuestions(test.id)

          totalQuestions += questions.length
        } catch (error) {
          console.error(
            `Failed to load questions for test ${test.id}:`,
            error
          )
        }
      }

      setQuestionCount(totalQuestions)
    } catch (error) {
      console.error(
        "Failed to load dashboard statistics:",
        error
      )
    } finally {
      setLoadingStats(false)
    }
  }

  // =========================================================
  // LOGOUT
  // =========================================================

  function handleLogout() {
    localStorage.removeItem("examly_admin")
    navigate("/admin/login")
  }

  // =========================================================
  // CREATE STUDENT
  // =========================================================

  async function handleCreateStudent(event) {
    event.preventDefault()

    setStudentError("")
    setStudentSuccess("")

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()
    const cleanSchoolName = schoolName.trim()

    if (!cleanName) {
      setStudentError("Student name is required.")
      return
    }

    if (!cleanEmail) {
      setStudentError("Student email is required.")
      return
    }

    if (!cleanSchoolName) {
     setStudentError("School name is required.")
    return
    }
 
    try {
      setSavingStudent(true)

      const newStudent = await createStudent(
        cleanName,
        cleanEmail,
        cleanSchoolName
      )

      setStudents((currentStudents) => [
        newStudent,
        ...currentStudents,
      ])

      setName("")
      setEmail("")
      setSchoolName("")

      setStudentSuccess(
        `Student "${newStudent.name}" created successfully.`
      )
    } catch (error) {
      setStudentError(
        getApiError(
          error,
          "Unable to create student."
        )
      )
    } finally {
      setSavingStudent(false)
    }
  }
  async function handleToggleStudentStatus(student) {
    try {
      const updatedStudent = await updateStudentStatus(
        student.id,
        !student.is_active
      )

      setStudents((currentStudents) =>
        currentStudents.map((currentStudent) =>
          currentStudent.id === updatedStudent.id
            ? updatedStudent
            : currentStudent
        )
      )
    } catch (error) {
      console.error(
        "Failed to update student status:",
        error
      )
    }
  }
  

  function closeStudentForm() {
    if (savingStudent) {
      return
    }

    setShowStudentForm(false)
    setName("")
    setEmail("")
    setSchoolName("")
    setStudentError("")
    setStudentSuccess("")
  }

  // =========================================================
  // SEARCH
  // =========================================================

  const filteredStudents = students.filter((student) => {
    const searchText = search.trim().toLowerCase()

    if (!searchText) {
      return true
    }

    return (
      student.name?.toLowerCase().includes(searchText) ||
      student.email?.toLowerCase().includes(searchText) ||
      String(student.id).includes(searchText)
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

      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">

        <div className="flex items-center justify-between px-6 py-4">

          {/* Logo */}

          <Link
            to="/admin/dashboard"
            className="flex items-center gap-2"
          >

            <span className="h-9 w-9 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">
              E
            </span>

            <span className="text-xl font-bold text-gray-900">
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>

            <span className="ml-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-[#4f6ef7]">
              Admin
            </span>

          </Link>

          {/* Admin */}

          <div className="flex items-center gap-4">

            <div className="hidden sm:block text-right">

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
                active
                onClick={() => navigate("/admin/dashboard")}
              />

              <SidebarItem
                icon="👨‍🎓"
                label="Students"
                active
                onClick={() => navigate("/admin/dashboard")}
              />

              <SidebarItem
                icon="📝"
                label="Tests"
                onClick={() => navigate("/admin/tests")}
              />

              <SidebarItem
                icon="📈"
                onClick={() => navigate("/admin/results")}
                label="Results"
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
                Admin Dashboard
              </h1>

              <p className="mt-2 text-gray-500">
                Manage students, examinations and questions.
              </p>

            </div>

            {/* =================================================
                STATS
            ================================================= */}

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">

              <StatCard
                icon="👨‍🎓"
                title="Students"
                value={students.length}
                description="Registered students"
              />

              <StatCard
                icon="📝"
                title="Tests"
                value={
                  loadingStats
                    ? "..."
                    : testCount
                }
                description="Created examinations"
              />

              <StatCard
                icon="❓"
                title="Questions"
                value={
                  loadingStats
                    ? "..."
                    : questionCount
                }
                description="Question bank"
              />

              <StatCard
                icon="📊"
                title="Attempts"
                value="0"
                description="Total exam attempts"
              />

            </div>

            {/* =================================================
                STUDENT MANAGEMENT
            ================================================= */}

            <div className="mt-8">

              {/* Section Header */}

              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

                <div>

                  <h2 className="text-xl font-bold text-gray-900">
                    Students
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Students created here can log in to Examly.
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowStudentForm(true)
                    setStudentError("")
                    setStudentSuccess("")
                  }}
                  className="btn-blue px-5 py-3 text-sm shadow-lg shadow-blue-500/20"
                >
                  + Add Student
                </button>

              </div>

              {/* Search */}

              <div className="mt-5">

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search by student ID, name or email..."
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                />

              </div>

              {/* Student Table */}

              <div className="mt-5 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                {loadingStudents ? (

                  <div className="px-6 py-12 text-center">

                    <p className="text-sm text-gray-500">
                      Loading students...
                    </p>

                  </div>

                ) : filteredStudents.length === 0 ? (

                  <div className="px-6 py-14 text-center">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                      👨‍🎓
                    </div>

                    <h3 className="mt-4 font-bold text-gray-900">
                      {search
                        ? "No students found"
                        : "No students yet"}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      {search
                        ? "Try a different search."
                        : "Create your first student to get started."}
                    </p>

                    {!search && (
                      <button
                        type="button"
                        onClick={() =>
                          setShowStudentForm(true)
                        }
                        className="btn-blue mt-5 px-5 py-2.5 text-sm"
                      >
                        + Add Student
                      </button>
                    )}

                  </div>

                ) : (

                  <div className="overflow-x-auto">

                    <table className="w-full min-w-[650px]">

                      <thead>

                        <tr className="border-b border-gray-100 bg-gray-50">

                          <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                            ID
                          </th>

                          <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Student
                          </th>

                          <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Email
                          </th>

                          <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                            Status
                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {filteredStudents.map((student) => (

                          <tr
                            key={student.id}
                            className="border-b border-gray-50 last:border-b-0 hover:bg-gray-50/70 transition"
                          >

                            <td className="px-6 py-4">

                              <span className="font-mono text-sm font-semibold text-gray-600">
                                #{student.id}
                              </span>

                            </td>

                            <td className="px-6 py-4">

                              <div className="flex items-center gap-3">

                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 font-bold text-[#4f6ef7]">
                                  {student.name
                                    ?.charAt(0)
                                    ?.toUpperCase()}
                                </div>

                                <div>

                                  <p className="font-semibold text-gray-900">
                                    {student.name}
                                  </p>

                                </div>

                              </div>

                            </td>

                            <td className="px-6 py-4">

                              <p className="text-sm text-gray-600">
                                {student.email}
                              </p>

                            </td>

                            <td className="px-6 py-4">

                               <button
                                 type="button"
                                  onClick={() => handleToggleStudentStatus(student)}
                                   className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold transition ${
                                    student.is_active
                                       ? "tag-green hover:opacity-80"
                                        : "bg-red-50 text-red-600 hover:bg-red-100"
                                       }`}
                                     >
                                   {student.is_active ? "Active" : "Inactive"}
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

          </div>

        </main>

      </div>

      {/* =====================================================
          ADD STUDENT MODAL
      ===================================================== */}

      {showStudentForm && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 px-5 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
                  Student
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Add Student
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Create an account for a student.
                </p>

              </div>

              <button
                type="button"
                onClick={closeStudentForm}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={handleCreateStudent}
              className="mt-6 space-y-5"
            >

              {/* Name */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Student Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) =>
                    setName(event.target.value)
                  }
                  placeholder="e.g. Rahul Patel"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                  autoFocus
                />

              </div>

              {/* Email */}

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="student@example.com"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                />

              </div>

              {/* School */}

<div>

  <label className="mb-2 block text-sm font-medium text-gray-700">
    School Name
  </label>

  <input
    type="text"
    value={schoolName}
    onChange={(event) =>
      setSchoolName(event.target.value)
    }
    placeholder="e.g. ABC School"
    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
  />

</div>
              {/* Error */}

              {studentError && (

                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {studentError}
                </div>

              )}

              {/* Success */}

              {studentSuccess && (

                <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {studentSuccess}
                </div>

              )}

              {/* Buttons */}

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeStudentForm}
                  disabled={savingStudent}
                  className="btn-outline flex-1 py-3 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingStudent}
                  className="btn-blue flex-1 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingStudent
                    ? "Creating..."
                    : "Create Student"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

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

export default AdminDashboard