import { Link } from "react-router-dom"

function Dashboard() {
  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold tracking-tight flex items-center gap-2">
            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">E</span>
            <span>Exam<span className="text-[#4f6ef7]">ly</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-400">Student</span>
            <div className="h-9 w-9 rounded-full stat-blue flex items-center justify-center text-white font-bold text-sm shadow-sm">
              S
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-6 py-10">

        {/* Welcome */}
        <div className="animate-fade-in-up">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">Welcome back</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900">
            Your Preparation Dashboard
          </h1>
          <p className="mt-2 text-gray-500">
            Practice, take mock tests, and track your JEE or NEET preparation.
          </p>
        </div>

        {/* Stats */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon="📝" title="Tests Attempted" value="0"  gradient="stat-blue"   delay="delay-100" />
          <StatCard icon="📈" title="Average Score"   value="0%" gradient="stat-green"  delay="delay-200" />
          <StatCard icon="🏆" title="Best Score"      value="0%" gradient="stat-amber"  delay="delay-300" />
          <StatCard icon="✅" title="Questions Solved" value="0" gradient="stat-violet" delay="delay-300" />
        </div>

        {/* Exam cards */}
        <section className="mt-12">
          <h2 className="text-xl font-bold text-gray-900">Choose Your Exam Track</h2>
          <p className="mt-1 text-sm text-gray-500">Select your target competitive examination.</p>

          <div className="mt-5 grid gap-6 md:grid-cols-2">

            {/* JEE */}
            <div className="card overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-48 overflow-hidden relative border-b border-gray-100 bg-blue-50">
                  <img src="/assets/jee_prep.jpg" alt="JEE Prep" className="w-full h-full object-cover" />
                  <div className="absolute top-4 right-4">
                    <span className="tag-blue rounded-full px-3 py-1 text-xs font-semibold shadow-sm">Engineering</span>
                  </div>
                </div>

                <div className="p-7">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl stat-blue flex items-center justify-center text-white font-bold text-xs shadow-sm">
                      JEE
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">JEE Main Preparation</h3>
                      <p className="text-xs text-gray-400">Physics, Chemistry &amp; Mathematics</p>
                    </div>
                  </div>

                  <p className="mt-4 text-gray-500 text-sm leading-6">
                    Full-length mock tests and chapter-wise questions tailored for JEE engineering entrance aspirants.
                  </p>

                  <div className="mt-5 flex gap-2 flex-wrap">
                    {["Physics", "Chemistry", "Mathematics"].map((s) => (
                      <span key={s} className="tag-blue rounded-full px-3 py-1 text-xs font-medium">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-7 pb-7 pt-2">
                <Link to="/exam-selection" state={{ exam: "JEE" }}
                  className="btn-blue block w-full py-3 text-center text-sm shadow-md shadow-blue-500/20">
                  Start JEE Practice →
                </Link>
              </div>
            </div>

            {/* NEET */}
            <div className="card overflow-hidden flex flex-col justify-between">
              <div>
                <div className="h-48 overflow-hidden relative border-b border-gray-100 bg-green-50">
                  <img src="/assets/neet_prep.jpg" alt="NEET Prep" className="w-full h-full object-cover" />
                  <div className="absolute top-4 right-4">
                    <span className="tag-green rounded-full px-3 py-1 text-xs font-semibold shadow-sm">Medical</span>
                  </div>
                </div>

                <div className="p-7">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl stat-green flex items-center justify-center text-white font-bold text-xs shadow-sm">
                      NEET
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">NEET Medical Preparation</h3>
                      <p className="text-xs text-gray-400">Physics, Chemistry &amp; Biology</p>
                    </div>
                  </div>

                  <p className="mt-4 text-gray-500 text-sm leading-6">
                    Comprehensive practice modules designed specifically for medical entrance exam success.
                  </p>

                  <div className="mt-5 flex gap-2 flex-wrap">
                    {["Physics", "Chemistry", "Biology"].map((s) => (
                      <span key={s} className="tag-green rounded-full px-3 py-1 text-xs font-medium">{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="px-7 pb-7 pt-2">
                <Link to="/exam-selection" state={{ exam: "NEET" }}
                  className="btn-green block w-full py-3 text-center text-sm shadow-md shadow-green-500/20">
                  Start NEET Practice →
                </Link>
              </div>
            </div>

          </div>
        </section>

        {/* Quick Practice */}
        <section className="mt-14 mb-8">
          <h2 className="text-xl font-bold text-gray-900">Quick Practice by Subject</h2>
          <p className="mt-1 text-sm text-gray-500">Improve weak areas with subject-wise practice sessions.</p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <PracticeCard icon="⚛️" title="Physics"     sub="JEE &amp; NEET" color="text-[#4f6ef7]" bg="bg-blue-50" />
            <PracticeCard icon="🧪" title="Chemistry"   sub="JEE &amp; NEET" color="text-violet-600" bg="bg-violet-50" />
            <PracticeCard icon="📐" title="Mathematics" sub="JEE"        color="text-amber-600" bg="bg-amber-50" />
            <PracticeCard icon="🧬" title="Biology"     sub="NEET"       color="text-green-600" bg="bg-green-50" />
          </div>
        </section>

      </main>
    </div>
  )
}

function StatCard({ icon, title, value, gradient, delay }) {
  return (
    <div className={`animate-fade-in-up ${delay} rounded-2xl p-6 ${gradient} text-white shadow-md`}>
      <span className="text-2xl">{icon}</span>
      <p className="mt-3 text-3xl font-extrabold">{value}</p>
      <p className="mt-1 text-sm font-medium text-white/80">{title}</p>
    </div>
  )
}

function PracticeCard({ icon, title, sub, color, bg }) {
  return (
    <div className="card p-5 flex flex-col">
      <div className={`h-10 w-10 rounded-xl ${bg} flex items-center justify-center text-lg`}>
        {icon}
      </div>
      <h3 className="mt-4 font-semibold text-gray-900">{title}</h3>
      <p className="mt-0.5 text-sm text-gray-400">{sub}</p>
      <button className={`mt-4 text-sm font-semibold ${color} hover:underline text-left`}>
        Practice →
      </button>
    </div>
  )
}

export default Dashboard
