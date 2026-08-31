import { Link } from "react-router-dom"

function Landing() {
  return (
    <div className="min-h-screen bg-[#f8f9fc] text-gray-900">

      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <Link
            to="/"
            className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2"
          >
            <span className="h-8 w-8 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-sm font-black shadow-md shadow-blue-500/20">
              E
            </span>

            <span>
              Exam<span className="text-[#4f6ef7]">ly</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">

            {/* LOGIN */}
            <Link
              to="/login"
              className="text-sm font-medium text-gray-500 hover:text-gray-900 transition px-3 py-2 rounded-lg hover:bg-gray-50"
            >
              Login
            </Link>

            {/* GET STARTED */}
            <Link
              to="/login"
              className="btn-blue px-5 py-2.5 text-sm"
            >
              Get Started
            </Link>

          </div>
        </div>
      </nav>

      <main>

        {/* Hero */}
        <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-16">

          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">

            <div className="animate-fade-in-up">

              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-4 py-1.5 text-sm font-medium text-blue-600">

                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                </span>

                Smart Examination Platform

              </div>

              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">

                Prepare Smarter,
                <br />

                <span className="text-[#4f6ef7]">
                  Score Higher.
                </span>

              </h1>

              <p className="mt-6 text-lg leading-8 text-gray-500 max-w-xl">
                Examly gives students a clean, distraction-free platform
                to take mock tests, track performance, and ace JEE &amp;
                NEET exams.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">

                {/* START PRACTICING */}
                <Link
                  to="/login"
                  className="btn-blue px-7 py-3.5 text-[15px] shadow-lg shadow-blue-500/25"
                >
                  Start Practicing →
                </Link>

                <a
                  href="#features"
                  className="btn-outline px-7 py-3.5 text-[15px]"
                >
                  Explore Features
                </a>

              </div>

              {/* Specs */}
              <div className="mt-10 grid grid-cols-3 gap-4 border-t border-gray-100 pt-8">

                <div>
                  <p className="text-2xl font-extrabold text-gray-900">
                    JEE &amp; NEET
                  </p>

                  <p className="text-xs text-gray-400 font-medium mt-0.5">
                    Target Exams
                  </p>
                </div>

                <div>
                  <p className="text-2xl font-extrabold text-gray-900">
                    MCQ &amp; Num
                  </p>

                  <p className="text-xs text-gray-400 font-medium mt-0.5">
                    Question Types
                  </p>
                </div>

                <div>
                  <p className="text-2xl font-extrabold text-gray-900">
                    Instant
                  </p>

                  <p className="text-xs text-gray-400 font-medium mt-0.5">
                    Score Analysis
                  </p>
                </div>

              </div>

            </div>

            {/* Hero Image */}
            <div className="relative animate-fade-in delay-100">

              <div className="overflow-hidden rounded-3xl border border-gray-200/80 bg-white p-3 shadow-2xl shadow-blue-500/10">

                <img
                  src="/assets/hero_student.jpg"
                  alt="Student preparing for online exam on laptop"
                  className="w-full h-auto rounded-2xl object-cover"
                />

              </div>

            </div>

          </div>

        </section>

        {/* Features */}
        <section
          id="features"
          className="bg-white border-y border-gray-100"
        >

          <div className="mx-auto max-w-7xl px-6 py-20">

            <div className="text-center mb-14">

              <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
                Features
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
                Everything you need to succeed
              </h2>

              <p className="mt-3 text-gray-500">
                A focused, simple, and powerful examination experience.
              </p>

            </div>

            <div className="grid gap-8 md:grid-cols-3">

              <FeatureCard
                icon="📝"
                color="bg-blue-50 text-blue-600"
                title="Online Exams"
                desc="Take MCQ and numerical exams through an easy-to-use, distraction-free interface."
              />

              <FeatureCard
                icon="📊"
                color="bg-green-50 text-green-600"
                title="Instant Results"
                desc="See your score, percentage, correct and wrong answers the moment you submit."
              />

              <FeatureCard
                icon="⚡"
                color="bg-amber-50 text-amber-600"
                title="Fast & Simple"
                desc="Focus on solving questions — Examly handles the entire exam workflow for you."
              />

            </div>

          </div>

        </section>

        {/* Exam Highlights */}
        <section className="mx-auto max-w-7xl px-6 py-20">

          <div className="text-center mb-14">

            <p className="text-sm font-semibold uppercase tracking-widest text-[#4f6ef7]">
              Built for Aspirants
            </p>

            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">
              Designed for Real Exam Practice
            </h2>

          </div>

          <div className="grid gap-6 md:grid-cols-3">

            <HighlightCard
              icon="🎯"
              title="Real Exam Environment"
              desc="Experience actual question navigation, timed section palette, and single-click MCQ or typed numerical inputs."
            />

            <HighlightCard
              icon="📈"
              title="Automated Marking Scheme"
              desc="Get real-time score evaluations based on negative marking rules (+4/-1 for MCQ, 0 for numerical)."
            />

            <HighlightCard
              icon="⚡"
              title="Instant Dashboard Metrics"
              desc="Keep track of your total attempts, average accuracy, and subject preparation levels in one place."
            />

          </div>

        </section>

        {/* CTA */}
        <section className="mx-auto max-w-5xl px-6 pb-24">

          <div
            className="rounded-3xl overflow-hidden shadow-xl"
            style={{
              background:
                "linear-gradient(135deg,#4f6ef7 0%,#818cf8 100%)",
            }}
          >

            <div className="px-10 py-16 text-center">

              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Ready to start practicing?
              </h2>

              <p className="mt-3 text-lg text-blue-100">
                Login and select your exam track to begin your practice session.
              </p>

              <Link
                to="/login"
                className="mt-8 inline-block rounded-xl bg-white px-8 py-4 font-bold text-[#4f6ef7] shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition"
              >
                Login &amp; Start →
              </Link>

            </div>

          </div>

        </section>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100">

        <div className="mx-auto flex max-w-7xl justify-between px-6 py-7 flex-wrap gap-4 items-center">

          <div className="flex items-center gap-2">

            <span className="h-7 w-7 rounded-lg bg-[#4f6ef7] text-white flex items-center justify-center text-xs font-black">
              E
            </span>

            <p className="font-semibold text-gray-800">
              Exam<span className="text-[#4f6ef7]">ly</span>
            </p>

          </div>

          <p className="text-sm text-gray-400">
            © 2026 Examly. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  )
}

function FeatureCard({ icon, color, title, desc }) {
  return (
    <div className="card p-8">

      <div
        className={`inline-flex h-12 w-12 items-center justify-center rounded-xl text-xl ${color}`}
      >
        {icon}
      </div>

      <h3 className="mt-5 text-lg font-semibold text-gray-900">
        {title}
      </h3>

      <p className="mt-2 text-gray-500 leading-7 text-[15px]">
        {desc}
      </p>

    </div>
  )
}

function HighlightCard({ icon, title, desc }) {
  return (
    <div className="card p-7">

      <div className="text-3xl mb-4">
        {icon}
      </div>

      <h3 className="text-lg font-bold text-gray-900">
        {title}
      </h3>

      <p className="mt-2 text-gray-500 text-sm leading-6">
        {desc}
      </p>

    </div>
  )
}

export default Landing