import { Link, useLocation } from "react-router-dom"

const subjectMeta = {
  Physics:     { icon: "⚛️", color: "bg-blue-50 text-blue-600",   tag: "tag-blue",   btn: "btn-blue"  },
  Chemistry:   { icon: "🧪", color: "bg-violet-50 text-violet-600", tag: "tag-violet", btn: "btn-blue"  },
  Mathematics: { icon: "📐", color: "bg-amber-50 text-amber-600",  tag: "tag-amber",  btn: "btn-blue"  },
  Biology:     { icon: "🧬", color: "bg-green-50 text-green-600",  tag: "tag-green",  btn: "btn-green" },
}

function ExamSelection() {
  const location = useLocation()
  const exam = location.state?.exam || "JEE"
  const subjects = exam === "NEET"
    ? ["Physics", "Chemistry", "Biology"]
    : ["Physics", "Chemistry", "Mathematics"]

  const isNeet = exam === "NEET"

  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold">Exam<span className="text-[#4f6ef7]">ly</span></Link>
          <Link to="/dashboard" className="text-sm font-medium text-gray-400 hover:text-gray-900 transition">← Dashboard</Link>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-14">
        <div className="animate-fade-in-up">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isNeet ? "tag-green" : "tag-blue"}`}>
            Exam Preparation
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-gray-900">
            {exam} Preparation
          </h1>
          <p className="mt-2 text-gray-500">Choose a subject to start your preparation.</p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {subjects.map((subject, i) => {
            const meta = subjectMeta[subject]
            const delay = ["delay-100","delay-200","delay-300"][i]
            return (
              <div key={subject} className={`card animate-fade-in-up ${delay} p-8`}>
                <div className={`h-14 w-14 rounded-xl flex items-center justify-center text-2xl ${meta.color}`}>
                  {meta.icon}
                </div>

                <h2 className="mt-5 text-xl font-bold text-gray-900">{subject}</h2>
                <p className="mt-2 text-sm text-gray-500 leading-6">
                  Practice {subject.toLowerCase()} questions and strengthen your {exam} preparation.
                </p>

                <ul className="mt-5 space-y-2">
                  {["Chapter-wise practice", "Mock tests", "Performance tracking"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-gray-500">
                      <span className="text-green-500 font-bold">✓</span> {item}
                    </li>
                  ))}
                </ul>

                <Link
                  to="/mock-tests"
                  state={{ exam, subject }}
                  className={`mt-7 block px-5 py-3 text-center text-[15px] ${meta.btn}`}
                >
                  View Mock Tests →
                </Link>
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default ExamSelection
