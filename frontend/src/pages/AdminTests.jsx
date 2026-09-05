import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import {
  getTests,
  getTestQuestions,
  getApiError,
} from "../api/client"

function AdminTests() {
  const navigate = useNavigate()

  const admin = JSON.parse(
    localStorage.getItem("examly_admin") || "null"
  )

  const [tests, setTests] = useState([])
  const [questionCounts, setQuestionCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const [showForm, setShowForm] = useState(false)

  const [title, setTitle] = useState("")
  const [examType, setExamType] = useState("JEE")
  const [subject, setSubject] = useState("Physics")
  const [duration, setDuration] = useState(30)
  const [schoolName, setSchoolName] = useState("")
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const [success, setSuccess] = useState("")

  // EDIT STATE
  const [editingTest, setEditingTest] = useState(null)
  const [editTitle, setEditTitle] = useState("")
  const [editExamType, setEditExamType] = useState("JEE")
  const [editSubject, setEditSubject] = useState("Physics")
  const [editDuration, setEditDuration] = useState(30)
  const [editSaving, setEditSaving] = useState(false)
  const [editError, setEditError] = useState("")

  // DELETE STATE
  const [deletingTest, setDeletingTest] = useState(null)
  const [deleteSaving, setDeleteSaving] = useState(false)
  const [deleteError, setDeleteError] = useState("")

  useEffect(() => {
    if (!admin) {
      navigate("/admin/login")
      return
    }

    loadTests()
  }, [])

  async function loadTests() {
    try {
      setLoading(true)
      setError("")

      const data = await getTests()

      setTests(data)

      const counts = {}

      await Promise.all(
        data.map(async (test) => {
          try {
            const questions = await getTestQuestions(test.id)
            counts[test.id] = questions.length
          } catch (questionError) {
            console.error(
              `Failed to load questions for test ${test.id}`,
              questionError
            )

            counts[test.id] = 0
          }
        })
      )

      setQuestionCounts(counts)
    } catch (error) {
      console.error("Failed to load tests:", error)

      setError(
        getApiError(
          error,
          "Unable to load tests."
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

  function openCreateForm() {
    setTitle("")
    setExamType("JEE")
    setSubject("Physics")
    setDuration(30)
    setSchoolName("")
    setFormError("")
    setSuccess("")
    setShowForm(true)
  }

  function closeForm() {
    if (saving) {
      return
    }

    setShowForm(false)
    setTitle("")
    setExamType("JEE")
    setSubject("Physics")
    setDuration(30)
    setSchoolName("")
    setFormError("")
  }

  async function handleCreateTest(event) {
    event.preventDefault()

    setFormError("")
    setSuccess("")

    const cleanTitle = title.trim()
    const cleanExamType = examType.trim()
    const cleanSubject = subject.trim()
    const cleanDuration = Number(duration)
    const cleanSchoolName = schoolName.trim()

    if (!cleanTitle) {
      setFormError("Test title is required.")
      return
    }

    if (!cleanExamType) {
      setFormError("Exam type is required.")
      return
    }

    if (!cleanSubject) {
      setFormError("Subject is required.")
      return
    }

    if (!cleanDuration || cleanDuration <= 0) {
      setFormError(
        "Duration must be greater than 0 minutes."
      )
      return
    }

    if (!cleanSchoolName) {
      setFormError("School name is required.")
      return
    }

    try {
      setSaving(true)

      const response = await fetch(
        `${
          import.meta.env.VITE_API_BASE_URL ||
          "http://localhost:8000"
        }/tests`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: cleanTitle,
            exam_type: cleanExamType,
            subject: cleanSubject,
            duration_minutes: cleanDuration,
            school_name: cleanSchoolName,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to create test."
        )
      }

      setTests((currentTests) => [
        data,
        ...currentTests,
      ])

      setQuestionCounts((currentCounts) => ({
        ...currentCounts,
        [data.id]: 0,
      }))

      setSuccess(
        `Test "${data.title}" created successfully.`
      )

      setTitle("")
      setExamType("JEE")
      setSubject("Physics")
      setDuration(30)
      setSchoolName("")
    } catch (error) {
      console.error("Failed to create test:", error)

      setFormError(
        getApiError(
          error,
          "Unable to create test."
        )
      )
    } finally {
      setSaving(false)
    }
  }

  function openTest(testId) {
    navigate(`/admin/tests/${testId}`)
  }

  // =========================
  // EDIT TEST
  // =========================

  function openEditForm(test) {
    setEditingTest(test)
    setEditTitle(test.title || "")
    setEditExamType(test.exam_type || "JEE")
    setEditSubject(test.subject || "Physics")
    setEditDuration(test.duration_minutes || 30)
    setEditError("")
  }

  function closeEditForm() {
    if (editSaving) {
      return
    }

    setEditingTest(null)
    setEditError("")
  }

  async function handleEditTest(event) {
    event.preventDefault()

    setEditError("")

    const cleanTitle = editTitle.trim()
    const cleanExamType = editExamType.trim()
    const cleanSubject = editSubject.trim()
    const cleanDuration = Number(editDuration)

    if (!cleanTitle) {
      setEditError("Test title is required.")
      return
    }

    if (!cleanExamType) {
      setEditError("Exam type is required.")
      return
    }

    if (!cleanSubject) {
      setEditError("Subject is required.")
      return
    }

    if (!cleanDuration || cleanDuration <= 0) {
      setEditError(
        "Duration must be greater than 0 minutes."
      )
      return
    }

    try {
      setEditSaving(true)

      const response = await fetch(
        `${
          import.meta.env.VITE_API_BASE_URL ||
          "http://localhost:8000"
        }/tests/${editingTest.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: cleanTitle,
            exam_type: cleanExamType,
            subject: cleanSubject,
            duration_minutes: cleanDuration,
            school_name: editingTest.school_name,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to update test."
        )
      }

      setTests((currentTests) =>
        currentTests.map((test) =>
          test.id === data.id ? data : test
        )
      )

      setEditingTest(null)

      setSuccess(
        `Test "${data.title}" updated successfully.`
      )
    } catch (error) {
      console.error("Failed to update test:", error)

      setEditError(
        getApiError(
          error,
          "Unable to update test."
        )
      )
    } finally {
      setEditSaving(false)
    }
  }

  // =========================
  // DELETE TEST
  // =========================

  function openDeleteConfirmation(test) {
    setDeletingTest(test)
    setDeleteError("")
  }

  function closeDeleteConfirmation() {
    if (deleteSaving) {
      return
    }

    setDeletingTest(null)
    setDeleteError("")
  }

  async function handleDeleteTest() {
    if (!deletingTest) {
      return
    }

    try {
      setDeleteSaving(true)
      setDeleteError("")

      const response = await fetch(
        `${
          import.meta.env.VITE_API_BASE_URL ||
          "http://localhost:8000"
        }/tests/${deletingTest.id}`,
        {
          method: "DELETE",
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || "Unable to delete test."
        )
      }

      setTests((currentTests) =>
        currentTests.filter(
          (test) => test.id !== deletingTest.id
        )
      )

      setQuestionCounts((currentCounts) => {
        const updatedCounts = {
          ...currentCounts,
        }

        delete updatedCounts[deletingTest.id]

        return updatedCounts
      })

      setDeletingTest(null)

      setSuccess(
        `Test "${deletingTest.title}" deleted successfully.`
      )
    } catch (error) {
      console.error("Failed to delete test:", error)

      setDeleteError(
        getApiError(
          error,
          "Unable to delete test."
        )
      )
    } finally {
      setDeleteSaving(false)
    }
  }

  if (!admin) {
    return null
  }

  return (
    <div className="min-h-screen bg-[#f8f9fc]">

      {/* NAVBAR */}

      <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white">

        <div className="flex items-center justify-between px-6 py-4">

          <Link
            to="/admin/dashboard"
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

          </Link>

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
              type="button"
              onClick={handleLogout}
              className="btn-outline px-4 py-2 text-sm"
            >
              Logout
            </button>

          </div>

        </div>

      </nav>

      <div className="flex min-h-[calc(100vh-73px)]">

        {/* SIDEBAR */}

        <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white lg:block">

          <div className="p-5">

            <p className="px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
              Management
            </p>

            <nav className="mt-4 space-y-1">

              <SidebarLink
                icon="📊"
                label="Dashboard"
                to="/admin/dashboard"
              />

              <SidebarLink
                icon="👨‍🎓"
                label="Students"
                to="/admin/students"
              />

              <SidebarLink
                icon="📝"
                label="Tests"
                to="/admin/tests"
                active
              />

              <SidebarLink
                icon="❓"
                label="Questions"
                to="/admin/questions"
              />

              <SidebarLink
                icon="📈"
                label="Results"
                to="/admin/results"
              />

            </nav>

            <div className="my-6 border-t border-gray-100" />

            <p className="px-3 text-xs font-semibold uppercase tracking-widest text-gray-400">
              System
            </p>

            <nav className="mt-4 space-y-1">

              <SidebarLink
                icon="⚙️"
                label="Settings"
                to="/admin/settings"
              />

            </nav>

          </div>

        </aside>

        {/* MAIN */}

        <main className="flex-1 p-6 lg:p-8">

          <div className="mx-auto max-w-7xl">

            {/* HEADER */}

            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">

              <div>

                <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
                  Administration
                </p>

                <h1 className="mt-1 text-3xl font-bold text-gray-900">
                  Tests
                </h1>

                <p className="mt-2 text-gray-500">
                  Create and manage examinations for students.
                </p>

              </div>

              <button
                type="button"
                onClick={openCreateForm}
                className="btn-blue px-5 py-3 text-sm shadow-lg shadow-blue-500/20"
              >
                + Create Test
              </button>

            </div>

            {/* SUCCESS */}

            {success && (
              <div className="mb-6 rounded-xl border border-green-100 bg-green-50 px-5 py-4 text-sm text-green-700">
                {success}
              </div>
            )}

            {/* ERROR */}

            {error && (
              <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* STATS */}

            <div className="mb-8 grid gap-5 sm:grid-cols-2">

              <div className="card p-6">

                <p className="text-sm font-medium text-gray-500">
                  Total Tests
                </p>

                <p className="mt-2 text-3xl font-extrabold text-gray-900">
                  {tests.length}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Created examinations
                </p>

              </div>

              <div className="card p-6">

                <p className="text-sm font-medium text-gray-500">
                  Total Questions
                </p>

                <p className="mt-2 text-3xl font-extrabold text-gray-900">
                  {Object.values(questionCounts).reduce(
                    (total, count) => total + count,
                    0
                  )}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  Questions across all tests
                </p>

              </div>

            </div>

            {/* TEST LIST */}

            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

              <div className="border-b border-gray-100 px-6 py-5">

                <h2 className="text-xl font-bold text-gray-900">
                  All Tests
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage examinations created in Examly.
                </p>

              </div>

              {loading ? (

                <div className="px-6 py-14 text-center">

                  <p className="text-sm text-gray-500">
                    Loading tests...
                  </p>

                </div>

              ) : tests.length === 0 ? (

                <div className="px-6 py-16 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                    📝
                  </div>

                  <h3 className="mt-4 font-bold text-gray-900">
                    No tests yet
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Create your first examination to get started.
                  </p>

                  <button
                    type="button"
                    onClick={openCreateForm}
                    className="btn-blue mt-5 px-5 py-2.5 text-sm"
                  >
                    + Create Test
                  </button>

                </div>

              ) : (

                <div className="overflow-x-auto">

                  <table className="w-full min-w-[1000px]">

                    <thead>

                      <tr className="border-b border-gray-100 bg-gray-50">

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          ID
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Test
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Exam Type
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Subject
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Duration
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Questions
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
                          Action
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {tests.map((test) => (

                        <tr
                          key={test.id}
                          onClick={() => openTest(test.id)}
                          className="cursor-pointer border-b border-gray-50 last:border-b-0 hover:bg-blue-50/60"
                        >

                          <td className="px-6 py-4">

                            <span className="font-mono text-sm font-semibold text-gray-600">
                              #{test.id}
                            </span>

                          </td>

                          <td className="px-6 py-4">

                            <p className="font-semibold text-gray-900">
                              {test.title}
                            </p>

                          </td>

                          <td className="px-6 py-4">

                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#4f6ef7]">
                              {test.exam_type}
                            </span>

                          </td>

                          <td className="px-6 py-4">

                            <p className="text-sm text-gray-600">
                              {test.subject}
                            </p>

                          </td>

                          <td className="px-6 py-4">

                            <p className="text-sm text-gray-600">
                              {test.duration_minutes} min
                            </p>

                          </td>

                          <td className="px-6 py-4">

                            <span className="font-semibold text-gray-800">
                              {questionCounts[test.id] ?? 0}
                            </span>

                          </td>

                          <td className="px-6 py-4">

                            <div className="flex items-center gap-2">

                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openTest(test.id)
                                }}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#4f6ef7] hover:bg-blue-100"
                              >
                                Open
                              </button>

                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openEditForm(test)
                                }}
                                className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
                              >
                                ✏️ Edit
                              </button>

                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation()
                                  openDeleteConfirmation(test)
                                }}
                                className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                              >
                                🗑️ Delete
                              </button>

                            </div>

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

      {/* CREATE TEST MODAL */}

      {showForm && (

        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 px-5 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
                  Examination
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Create Test
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Create a new examination for students.
                </p>

              </div>

              <button
                type="button"
                onClick={closeForm}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={handleCreateTest}
              className="mt-6 space-y-5"
            >

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Test Title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(event) =>
                    setTitle(event.target.value)
                  }
                  placeholder="e.g. Physics Mock Test 1"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                  autoFocus
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Exam Type
                </label>

                <select
                  value={examType}
                  onChange={(event) =>
                    setExamType(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                >

                  <option value="JEE">
                    JEE
                  </option>

                  <option value="NEET">
                    NEET
                  </option>

                  <option value="School">
                    School
                  </option>

                  <option value="Mock">
                    Mock Test
                  </option>

                </select>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Subject
                </label>

                <select
                  value={subject}
                  onChange={(event) =>
                    setSubject(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                >

                  <option value="Physics">
                    Physics
                  </option>

                  <option value="Chemistry">
                    Chemistry
                  </option>

                  <option value="Mathematics">
                    Mathematics
                  </option>

                  <option value="Biology">
                    Biology
                  </option>

                  <option value="English">
                    English
                  </option>

                </select>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Duration (minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(event) =>
                    setDuration(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#4f6ef7] focus:ring-4 focus:ring-blue-50"
                />

              </div>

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

              {formError && (

                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {formError}
                </div>

              )}

              {success && (

                <div className="rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {success}
                </div>

              )}

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="btn-outline flex-1 py-3 text-sm"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-blue flex-1 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Creating..."
                    : "Create Test"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* EDIT TEST MODAL */}

      {editingTest && (

        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-900/40 px-5 backdrop-blur-sm">

          <div className="w-full max-w-lg rounded-2xl bg-white p-7 shadow-2xl">

            <div className="flex items-start justify-between">

              <div>

                <p className="text-sm font-semibold uppercase tracking-widest text-amber-600">
                  Examination
                </p>

                <h2 className="mt-1 text-2xl font-bold text-gray-900">
                  Edit Test
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Update the examination details.
                </p>

              </div>

              <button
                type="button"
                onClick={closeEditForm}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                ✕
              </button>

            </div>

            <form
              onSubmit={handleEditTest}
              className="mt-6 space-y-5"
            >

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Test Title
                </label>

                <input
                  type="text"
                  value={editTitle}
                  onChange={(event) =>
                    setEditTitle(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-50"
                  autoFocus
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Exam Type
                </label>

                <select
                  value={editExamType}
                  onChange={(event) =>
                    setEditExamType(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-50"
                >

                  <option value="JEE">
                    JEE
                  </option>

                  <option value="NEET">
                    NEET
                  </option>

                  <option value="School">
                    School
                  </option>

                  <option value="Mock">
                    Mock Test
                  </option>

                </select>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Subject
                </label>

                <select
                  value={editSubject}
                  onChange={(event) =>
                    setEditSubject(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-50"
                >

                  <option value="Physics">
                    Physics
                  </option>

                  <option value="Chemistry">
                    Chemistry
                  </option>

                  <option value="Mathematics">
                    Mathematics
                  </option>

                  <option value="Biology">
                    Biology
                  </option>

                  <option value="English">
                    English
                  </option>

                </select>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Duration (minutes)
                </label>

                <input
                  type="number"
                  min="1"
                  value={editDuration}
                  onChange={(event) =>
                    setEditDuration(event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-50"
                />

              </div>

              {editError && (

                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {editError}
                </div>

              )}

              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={closeEditForm}
                  disabled={editSaving}
                  className="btn-outline flex-1 py-3 text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={editSaving}
                  className="btn-blue flex-1 py-3 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {editSaving
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* DELETE CONFIRMATION */}

      {deletingTest && (

        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-gray-900/40 px-5 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-xl">
              🗑️
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              Delete Test?
            </h2>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-800">
                "{deletingTest.title}"
              </span>
              ? This action cannot be undone.
            </p>

            {deleteError && (

              <div className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
                {deleteError}
              </div>

            )}

            <div className="mt-6 flex gap-3">

              <button
                type="button"
                onClick={closeDeleteConfirmation}
                disabled={deleteSaving}
                className="btn-outline flex-1 py-3 text-sm"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteTest}
                disabled={deleteSaving}
                className="flex-1 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleteSaving
                  ? "Deleting..."
                  : "Delete Test"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}

function SidebarLink({
  icon,
  label,
  to,
  active = false,
}) {
  return (
    <Link
      to={to}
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
    </Link>
  )
}

export default AdminTests