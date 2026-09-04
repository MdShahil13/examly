import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"

import {
  getTests,
  getTestQuestions,
  getApiError,
} from "../api/client"

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000"

const initialOptions = [
  { text: "", is_correct: false },
  { text: "", is_correct: false },
  { text: "", is_correct: false },
  { text: "", is_correct: false },
]

export default function AdminTestDetails() {
  const navigate = useNavigate()
  const { testId } = useParams()

  const [test, setTest] = useState(null)
  const [questions, setQuestions] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  const [showAddQuestion, setShowAddQuestion] = useState(false)
  const [showEditQuestion, setShowEditQuestion] = useState(false)

  const [editingQuestionId, setEditingQuestionId] = useState(null)

  const [questionType, setQuestionType] = useState("mcq")
  const [questionText, setQuestionText] = useState("")
  const [marks, setMarks] = useState("1")
  const [numericalAnswer, setNumericalAnswer] = useState("")

  const [options, setOptions] = useState(initialOptions)

  useEffect(() => {
    const admin = localStorage.getItem("examly_admin")

    if (!admin) {
      navigate("/admin/login")
      return
    }

    loadData()
  }, [testId])

  async function loadData() {
    try {
      setLoading(true)
      setError("")

      const tests = await getTests()

      const currentTest = tests.find(
        (item) => Number(item.id) === Number(testId)
      )

      if (!currentTest) {
        setError("Test not found.")
        return
      }

      setTest(currentTest)

      const testQuestions = await getTestQuestions(testId)

      setQuestions(testQuestions || [])
    } catch (err) {
      console.error(err)
      setError(getApiError(err, "Failed to load test details."))
    } finally {
      setLoading(false)
    }
  }

  function resetQuestionForm() {
    setQuestionType("mcq")
    setQuestionText("")
    setMarks("1")
    setNumericalAnswer("")
    setOptions(
      initialOptions.map((option) => ({
        ...option,
      }))
    )
  }

  function closeAddQuestionModal() {
    if (saving) return

    setShowAddQuestion(false)
    resetQuestionForm()
  }

  function closeEditQuestionModal() {
    if (saving) return

    setShowEditQuestion(false)
    setEditingQuestionId(null)
    resetQuestionForm()
  }

  function updateOption(index, value) {
    setOptions((previous) =>
      previous.map((option, optionIndex) => {
        if (optionIndex !== index) {
          return option
        }

        return {
          ...option,
          text: value,
        }
      })
    )
  }

  function selectCorrectOption(index) {
    setOptions((previous) =>
      previous.map((option, optionIndex) => ({
        ...option,
        is_correct: optionIndex === index,
      }))
    )
  }

  async function handleAddQuestion(event) {
    event.preventDefault()

    setError("")

    if (!questionText.trim()) {
      setError("Please enter the question.")
      return
    }

    if (!marks || Number(marks) <= 0) {
      setError("Marks must be greater than 0.")
      return
    }

    if (questionType === "mcq") {
      const filledOptions = options.filter(
        (option) =>
          typeof option.text === "string" &&
          option.text.trim() !== ""
      )

      if (filledOptions.length < 2) {
        setError("MCQ must have at least 2 options.")
        return
      }

      const correctOptions = filledOptions.filter(
        (option) => option.is_correct === true
      )

      if (correctOptions.length !== 1) {
        setError("MCQ must have exactly one correct option.")
        return
      }
    }

    if (questionType === "numerical") {
      if (!numericalAnswer.trim()) {
        setError("Please enter the correct numerical answer.")
        return
      }
    }

    try {
      setSaving(true)

      const payload = {
        test_id: Number(testId),
        question_text: questionText.trim(),
        marks: Number(marks),
        question_type: questionType,
      }

      if (questionType === "mcq") {
        payload.options = options
          .filter(
            (option) =>
              typeof option.text === "string" &&
              option.text.trim() !== ""
          )
          .map((option) => ({
            option_text: option.text.trim(),
            is_correct: option.is_correct === true,
          }))
      }

      if (questionType === "numerical") {
        payload.correct_answer = numericalAnswer.trim()
      }

      console.log("Creating question:", payload)

      const response = await fetch(
        `${API_BASE_URL}/questions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to create question."
        )
      }

      console.log("Question created:", data)

      await loadData()

      closeAddQuestionModal()
    } catch (err) {
      console.error(err)

      setError(
        err?.message ||
          "Failed to create question."
      )
    } finally {
      setSaving(false)
    }
  }

  // -------------------------------------------------
  // OPEN EDIT QUESTION
  // -------------------------------------------------

  function openEditQuestion(question) {
    setError("")
    setEditingQuestionId(question.id)

    setQuestionType(question.question_type || "mcq")
    setQuestionText(question.question_text || "")
    setMarks(String(question.marks || 1))

    if (question.question_type === "mcq") {
      const existingOptions = Array.isArray(question.options)
        ? question.options
        : []

      const formattedOptions = existingOptions
        .slice(0, 4)
        .map((option) => ({
          text: option.option_text || "",
          is_correct: false,
        }))

      while (formattedOptions.length < 4) {
        formattedOptions.push({
          text: "",
          is_correct: false,
        })
      }

      setOptions(formattedOptions)
      setNumericalAnswer("")
    }

    if (question.question_type === "numerical") {
      setNumericalAnswer("")
      setOptions(
        initialOptions.map((option) => ({
          ...option,
        }))
      )
    }

    setShowEditQuestion(true)
  }

  // -------------------------------------------------
  // EDIT QUESTION
  // -------------------------------------------------

  async function handleEditQuestion(event) {
    event.preventDefault()

    setError("")

    if (!editingQuestionId) {
      setError("Question ID is missing.")
      return
    }

    if (!questionText.trim()) {
      setError("Please enter the question.")
      return
    }

    if (!marks || Number(marks) <= 0) {
      setError("Marks must be greater than 0.")
      return
    }

    if (questionType === "mcq") {
      const filledOptions = options.filter(
        (option) =>
          typeof option.text === "string" &&
          option.text.trim() !== ""
      )

      if (filledOptions.length < 2) {
        setError("MCQ must have at least 2 options.")
        return
      }

      const correctOptions = filledOptions.filter(
        (option) => option.is_correct === true
      )

      if (correctOptions.length !== 1) {
        setError(
          "Please select exactly one correct option."
        )
        return
      }
    }

    if (questionType === "numerical") {
      if (!numericalAnswer.trim()) {
        setError(
          "Please enter the correct numerical answer."
        )
        return
      }
    }

    try {
      setSaving(true)

      const payload = {
        test_id: Number(testId),
        question_text: questionText.trim(),
        marks: Number(marks),
        question_type: questionType,
      }

      if (questionType === "mcq") {
        payload.options = options
          .filter(
            (option) =>
              typeof option.text === "string" &&
              option.text.trim() !== ""
          )
          .map((option) => ({
            option_text: option.text.trim(),
            is_correct: option.is_correct === true,
          }))
      }

      if (questionType === "numerical") {
        payload.correct_answer =
          numericalAnswer.trim()
      }

      console.log("Updating question:", payload)

      const response = await fetch(
        `${API_BASE_URL}/questions/${editingQuestionId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to update question."
        )
      }

      console.log("Question updated:", data)

      await loadData()

      closeEditQuestionModal()
    } catch (err) {
      console.error(err)

      setError(
        err?.message ||
          "Failed to update question."
      )
    } finally {
      setSaving(false)
    }
  }

  // -------------------------------------------------
  // DELETE QUESTION
  // -------------------------------------------------

  async function handleDeleteQuestion(question) {
    const confirmed = window.confirm(
      `Are you sure you want to delete Question ${question.id}?\n\n"${question.question_text}"`
    )

    if (!confirmed) {
      return
    }

    try {
      setError("")
      setSaving(true)

      const response = await fetch(
        `${API_BASE_URL}/questions/${question.id}`,
        {
          method: "DELETE",
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to delete question."
        )
      }

      console.log("Question deleted:", data)

      await loadData()
    } catch (err) {
      console.error(err)

      setError(
        err?.message ||
          "Failed to delete question."
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fc] flex items-center justify-center">
        <div className="text-gray-600">
          Loading test details...
        </div>
      </div>
    )
  }

  if (!test) {
    return (
      <div className="min-h-screen bg-[#f7f8fc] flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm">
          <p className="text-red-500 mb-4">
            {error || "Test not found."}
          </p>

          <button
            type="button"
            onClick={() =>
              navigate("/admin/tests")
            }
            className="px-4 py-2 rounded-lg bg-[#4f6ef7] text-white"
          >
            Back to Tests
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f7f8fc] flex">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white border-r border-gray-200 min-h-screen fixed left-0 top-0">

        <div className="px-6 py-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-[#4f6ef7]">
            Examly
          </h1>

          <p className="text-xs text-gray-500 mt-1">
            Admin Panel
          </p>
        </div>

        <nav className="p-4 space-y-2">

          <button
            type="button"
            onClick={() =>
              navigate("/admin/dashboard")
            }
            className="w-full text-left px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50"
          >
            📊 Dashboard
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/admin/dashboard")
            }
            className="w-full text-left px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-50"
          >
            👨‍🎓 Students
          </button>

          <button
            type="button"
            onClick={() =>
              navigate("/admin/tests")
            }
            className="w-full text-left px-4 py-3 rounded-xl bg-[#eef1ff] text-[#4f6ef7] font-semibold"
          >
            📝 Tests
          </button>

          <button
            type="button"
            className="w-full text-left px-4 py-3 rounded-xl text-gray-400 cursor-not-allowed"
          >
            ❓ Questions
          </button>

          <button
            type="button"
            className="w-full text-left px-4 py-3 rounded-xl text-gray-400 cursor-not-allowed"
          >
            📈 Results
          </button>

          <button
            type="button"
            className="w-full text-left px-4 py-3 rounded-xl text-gray-400 cursor-not-allowed"
          >
            ⚙️ Settings
          </button>

        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="ml-64 flex-1 p-8">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-8">

          <div>
            <button
              type="button"
              onClick={() =>
                navigate("/admin/tests")
              }
              className="text-sm text-gray-500 hover:text-[#4f6ef7] mb-3"
            >
              ← Back to Tests
            </button>

            <h2 className="text-3xl font-bold text-gray-900">
              {test.title}
            </h2>

            <p className="text-gray-500 mt-1">
              Manage questions for this test
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("")
              resetQuestionForm()
              setShowAddQuestion(true)
            }}
            className="px-5 py-3 rounded-xl bg-[#4f6ef7] text-white font-semibold hover:bg-[#405bd6]"
          >
            + Add Question
          </button>

        </div>

        {/* TEST INFO */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5 mb-8">

          <InfoCard
            title="Exam Type"
            value={test.exam_type || "JEE"}
          />

          <InfoCard
            title="Subject"
            value={test.subject || "Physics"}
          />

          <InfoCard
            title="Duration"
            value={`${test.duration_minutes || 30} min`}
          />

          <InfoCard
            title="Questions"
            value={questions.length}
          />

        </div>

        {/* ERROR */}
        {error &&
          !showAddQuestion &&
          !showEditQuestion && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-5 py-4 rounded-xl">
              {error}
            </div>
          )}

        {/* QUESTIONS */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100">

          <div className="px-6 py-5 border-b border-gray-100">
            <h3 className="text-lg font-bold text-gray-900">
              Questions
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              {questions.length} question
              {questions.length !== 1 ? "s" : ""} in this test
            </p>
          </div>

          {questions.length === 0 ? (
            <div className="p-12 text-center">

              <div className="text-5xl mb-4">
                📝
              </div>

              <h4 className="text-lg font-semibold text-gray-800">
                No questions yet
              </h4>

              <p className="text-gray-500 mt-2 mb-6">
                Add the first question to this test.
              </p>

              <button
                type="button"
                onClick={() => {
                  setError("")
                  resetQuestionForm()
                  setShowAddQuestion(true)
                }}
                className="px-5 py-3 rounded-xl bg-[#4f6ef7] text-white font-semibold"
              >
                + Add Question
              </button>

            </div>
          ) : (
            <div className="divide-y divide-gray-100">

              {questions.map((question, index) => (
                <div
                  key={question.id}
                  className="p-6"
                >

                  <div className="flex items-start justify-between gap-6">

                    <div className="flex-1">

                      <div className="flex items-center gap-3 mb-3">

                        <span className="w-8 h-8 rounded-lg bg-[#eef1ff] text-[#4f6ef7] flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </span>

                        <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-semibold uppercase">
                          {question.question_type}
                        </span>

                        <span className="text-sm text-gray-500">
                          {question.marks} mark
                          {question.marks !== 1 ? "s" : ""}
                        </span>

                      </div>

                      <p className="text-gray-900 font-medium leading-relaxed">
                        {question.question_text}
                      </p>

                      {/* MCQ OPTIONS */}
                      {question.question_type === "mcq" &&
                        Array.isArray(question.options) &&
                        question.options.length > 0 && (
                          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">

                            {question.options.map(
                              (option, optionIndex) => (
                                <div
                                  key={
                                    option.id ||
                                    optionIndex
                                  }
                                  className="border border-gray-200 rounded-lg px-4 py-3 bg-gray-50"
                                >
                                  <span className="font-semibold text-gray-600 mr-2">
                                    {String.fromCharCode(
                                      65 + optionIndex
                                    )}
                                    .
                                  </span>

                                  <span className="text-gray-700">
                                    {typeof option.option_text ===
                                    "string"
                                      ? option.option_text
                                      : ""}
                                  </span>
                                </div>
                              )
                            )}

                          </div>
                        )}

                      {/* NUMERICAL */}
                      {question.question_type ===
                        "numerical" &&
                        question.correct_answer && (
                          <div className="mt-4 text-sm text-gray-500">
                            Correct answer is configured.
                          </div>
                        )}

                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex items-center gap-2 shrink-0">

                      <button
                        type="button"
                        onClick={() =>
                          openEditQuestion(question)
                        }
                        disabled={saving}
                        className="px-4 py-2 rounded-lg border border-[#4f6ef7] text-[#4f6ef7] font-semibold text-sm hover:bg-[#eef1ff] disabled:opacity-50"
                      >
                        ✏️ Edit
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDeleteQuestion(question)
                        }
                        disabled={saving}
                        className="px-4 py-2 rounded-lg border border-red-200 text-red-600 font-semibold text-sm hover:bg-red-50 disabled:opacity-50"
                      >
                        🗑️ Delete
                      </button>

                    </div>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>

      </main>

      {/* ADD QUESTION MODAL */}
      {showAddQuestion && (
        <QuestionModal
          title="Add Question"
          subtitle={`Add a question to "${test.title}"`}
          questionType={questionType}
          setQuestionType={setQuestionType}
          questionText={questionText}
          setQuestionText={setQuestionText}
          marks={marks}
          setMarks={setMarks}
          numericalAnswer={numericalAnswer}
          setNumericalAnswer={setNumericalAnswer}
          options={options}
          updateOption={updateOption}
          selectCorrectOption={selectCorrectOption}
          onClose={closeAddQuestionModal}
          onSubmit={handleAddQuestion}
          saving={saving}
          error={error}
          submitText="Save Question"
        />
      )}

      {/* EDIT QUESTION MODAL */}
      {showEditQuestion && (
        <QuestionModal
          title="Edit Question"
          subtitle={`Edit Question ${editingQuestionId} in "${test.title}"`}
          questionType={questionType}
          setQuestionType={setQuestionType}
          questionText={questionText}
          setQuestionText={setQuestionText}
          marks={marks}
          setMarks={setMarks}
          numericalAnswer={numericalAnswer}
          setNumericalAnswer={setNumericalAnswer}
          options={options}
          updateOption={updateOption}
          selectCorrectOption={selectCorrectOption}
          onClose={closeEditQuestionModal}
          onSubmit={handleEditQuestion}
          saving={saving}
          error={error}
          submitText="Update Question"
          isEdit
        />
      )}

    </div>
  )
}

function QuestionModal({
  title,
  subtitle,
  questionType,
  setQuestionType,
  questionText,
  setQuestionText,
  marks,
  setMarks,
  numericalAnswer,
  setNumericalAnswer,
  options,
  updateOption,
  selectCorrectOption,
  onClose,
  onSubmit,
  saving,
  error,
  submitText,
  isEdit = false,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto">

        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">

          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {title}
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              {subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-700 text-2xl disabled:opacity-50"
          >
            ×
          </button>

        </div>

        {/* BODY */}
        <form
          onSubmit={onSubmit}
          className="p-6 space-y-6"
        >

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* EDIT NOTICE */}
          {isEdit && (
            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg text-sm">
              {questionType === "mcq"
                ? "For MCQ, select the correct option again before updating."
                : "Enter the correct numerical answer again before updating."}
            </div>
          )}

          {/* QUESTION TYPE */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Question Type
            </label>

            <select
              value={questionType}
              onChange={(event) =>
                setQuestionType(event.target.value)
              }
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#4f6ef7]"
            >
              <option value="mcq">
                MCQ
              </option>

              <option value="numerical">
                Numerical
              </option>
            </select>

          </div>

          {/* QUESTION */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Question
            </label>

            <textarea
              value={questionText}
              onChange={(event) =>
                setQuestionText(event.target.value)
              }
              rows={4}
              placeholder="Enter your question..."
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#4f6ef7] resize-none"
            />

          </div>

          {/* MARKS */}
          <div>

            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Marks
            </label>

            <input
              type="number"
              min="1"
              value={marks}
              onChange={(event) =>
                setMarks(event.target.value)
              }
              className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#4f6ef7]"
            />

          </div>

          {/* MCQ OPTIONS */}
          {questionType === "mcq" && (
            <div>

              <div className="mb-3">

                <label className="block text-sm font-semibold text-gray-700">
                  Options
                </label>

                <p className="text-xs text-gray-500 mt-1">
                  Select the radio button for the correct answer.
                </p>

              </div>

              <div className="space-y-3">

                {options.map((option, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3"
                  >

                    <input
                      type="radio"
                      name={`correct-option-${isEdit ? "edit" : "add"}`}
                      checked={
                        option.is_correct === true
                      }
                      onChange={() =>
                        selectCorrectOption(index)
                      }
                      className="w-4 h-4"
                    />

                    <span className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
                      {String.fromCharCode(
                        65 + index
                      )}
                    </span>

                    <input
                      type="text"
                      value={
                        typeof option.text ===
                        "string"
                          ? option.text
                          : ""
                      }
                      onChange={(event) =>
                        updateOption(
                          index,
                          event.target.value
                        )
                      }
                      placeholder={`Option ${String.fromCharCode(
                        65 + index
                      )}`}
                      className="flex-1 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#4f6ef7]"
                    />

                  </div>
                ))}

              </div>

            </div>
          )}

          {/* NUMERICAL */}
          {questionType === "numerical" && (
            <div>

              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Correct Answer
              </label>

              <input
                type="text"
                value={numericalAnswer}
                onChange={(event) =>
                  setNumericalAnswer(
                    event.target.value
                  )
                }
                placeholder="Enter correct numerical answer"
                className="w-full border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#4f6ef7]"
              />

            </div>
          )}

          {/* BUTTONS */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-3 rounded-xl bg-[#4f6ef7] text-white font-semibold hover:bg-[#405bd6] disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : submitText}
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}

function InfoCard({ title, value }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">

      <p className="text-sm text-gray-500">
        {title}
      </p>

      <p className="text-2xl font-bold text-gray-900 mt-2">
        {value}
      </p>

    </div>
  )
}