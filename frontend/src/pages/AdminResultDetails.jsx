import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { getResult, getApiError } from "../api/client"

function AdminResultDetails() {
  const navigate = useNavigate()
  const { attemptId } = useParams()

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const admin = localStorage.getItem("examly_admin")

    if (!admin) {
      navigate("/admin/login")
      return
    }

    loadResult()
  }, [attemptId])

  async function loadResult() {
    try {
      setLoading(true)
      setError("")

      const data = await getResult(attemptId)

      setResult(data)
    } catch (err) {
      console.error(err)
      setError(getApiError(err, "Failed to load result"))
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={styles.center}>
        <h2>Loading result...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div style={styles.center}>
        <h2>Unable to load result</h2>
        <p style={{ color: "red" }}>{error}</p>

        <button
          style={styles.backButton}
          onClick={() => navigate("/admin/results")}
        >
          ← Back to Results
        </button>
      </div>
    )
  }

  if (!result) {
    return (
      <div style={styles.center}>
        <h2>No result found</h2>

        <button
          style={styles.backButton}
          onClick={() => navigate("/admin/results")}
        >
          ← Back to Results
        </button>
      </div>
    )
  }

  return (
    <div style={styles.page}>

      {/* HEADER */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Result Details</h1>
          <p style={styles.subtitle}>
            Attempt #{attemptId}
          </p>
        </div>

        <button
          style={styles.backButton}
          onClick={() => navigate("/admin/results")}
        >
          ← Back to Results
        </button>
      </div>

      {/* STUDENT + TEST INFORMATION */}
      <div style={styles.infoGrid}>

        <div style={styles.infoCard}>
          <p style={styles.label}>Student</p>
          <h2>{result.student_name || "Unknown Student"}</h2>
          <p>{result.student_email || "No email"}</p>
        </div>

        <div style={styles.infoCard}>
          <p style={styles.label}>Test</p>
          <h2>{result.test_title || "Unknown Test"}</h2>
          <p>Test ID: {result.test_id}</p>
        </div>

        <div style={styles.infoCard}>
          <p style={styles.label}>Score</p>
          <h2>
            {result.score} / {result.total_marks}
          </h2>
          <p>{result.percentage}%</p>
        </div>

      </div>

      {/* SUMMARY */}
      <div style={styles.summaryCard}>
        <h2>Performance Summary</h2>

        <div style={styles.summaryGrid}>

          <div style={styles.summaryItem}>
            <span>Correct</span>
            <strong>{result.correct_answers}</strong>
          </div>

          <div style={styles.summaryItem}>
            <span>Wrong</span>
            <strong>{result.wrong_answers}</strong>
          </div>

          <div style={styles.summaryItem}>
            <span>Unanswered</span>
            <strong>{result.unanswered_questions}</strong>
          </div>

          <div style={styles.summaryItem}>
            <span>Percentage</span>
            <strong>{result.percentage}%</strong>
          </div>

        </div>
      </div>

      {/* QUESTION REVIEW */}
      <div style={styles.questionsCard}>

        <h2>Question Review</h2>

        {result.questions?.length > 0 ? (
          result.questions.map((question, index) => (
            <div
              key={question.question_id || index}
              style={styles.questionCard}
            >

              <div style={styles.questionHeader}>
                <h3>
                  Q{index + 1}. {question.question_text}
                </h3>

                <span style={styles.marks}>
                  {question.marks} marks
                </span>
              </div>

              <div style={styles.answerSection}>

                <p>
                  <strong>Your Answer:</strong>{" "}
                  {question.student_answer || "Not Answered"}
                </p>

                <p>
                  <strong>Correct Answer:</strong>{" "}
                  {question.correct_answer || "Not Available"}
                </p>

                <p>
                  <strong>Status:</strong>{" "}
                  <span
                    style={{
                      color: question.is_correct
                        ? "green"
                        : question.student_answer
                        ? "red"
                        : "#777",
                      fontWeight: "bold",
                    }}
                  >
                    {question.is_correct
                      ? "Correct"
                      : question.student_answer
                      ? "Wrong"
                      : "Unanswered"}
                  </span>
                </p>

              </div>

            </div>
          ))
        ) : (
          <p>No question details available.</p>
        )}

      </div>

    </div>
  )
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f5f7fb",
    padding: "30px",
    boxSizing: "border-box",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "30px",
  },

  title: {
    margin: 0,
    fontSize: "32px",
  },

  subtitle: {
    marginTop: "5px",
    color: "#666",
  },

  backButton: {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#222",
    color: "white",
    cursor: "pointer",
    fontSize: "14px",
  },

  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "20px",
    marginBottom: "25px",
  },

  infoCard: {
    background: "white",
    padding: "22px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },

  label: {
    color: "#777",
    fontSize: "14px",
    marginBottom: "8px",
  },

  summaryCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    marginBottom: "25px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },

  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "15px",
    marginTop: "20px",
  },

  summaryItem: {
    padding: "18px",
    background: "#f7f8fa",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  questionsCard: {
    background: "white",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
  },

  questionCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "20px",
    marginTop: "18px",
  },

  questionHeader: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    alignItems: "flex-start",
  },

  marks: {
    whiteSpace: "nowrap",
    color: "#666",
    fontSize: "14px",
  },

  answerSection: {
    marginTop: "15px",
    lineHeight: "1.7",
  },

  center: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    gap: "15px",
  },
}

export default AdminResultDetails