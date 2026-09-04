import { BrowserRouter, Routes, Route } from "react-router-dom"

import Landing from "./pages/Landing"
import Dashboard from "./pages/Dashboard"
import Instructions from "./pages/Instructions"
import Exam from "./pages/Exam"
import Result from "./pages/Result"
import ExamSelection from "./pages/ExamSelection"
import MockTests from "./pages/MockTests"
import Login from "./pages/Login"

// ADMIN
import AdminLogin from "./pages/AdminLogin"
import AdminDashboard from "./pages/AdminDashboard"
import AdminTests from "./pages/AdminTests"
import AdminTestDetails from "./pages/AdminTestDetails"
import AdminResults from "./pages/AdminResults"
import AdminResultDetails from "./pages/AdminResultDetails"

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =====================================================
            STUDENT
        ===================================================== */}

        <Route
          path="/"
          element={<Landing />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/exam-selection"
          element={<ExamSelection />}
        />

        <Route
          path="/mock-tests"
          element={<MockTests />}
        />

        <Route
          path="/instructions"
          element={<Instructions />}
        />

        <Route
          path="/exam"
          element={<Exam />}
        />

        <Route
          path="/result"
          element={<Result />}
        />

        <Route
          path="/login"
          element={<Login />}
        />


        {/* =====================================================
            ADMIN
        ===================================================== */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        {/* ADMIN TESTS */}
        <Route
          path="/admin/tests"
          element={<AdminTests />}
        />

        {/* ADMIN TEST DETAILS */}
        <Route
          path="/admin/tests/:testId"
          element={<AdminTestDetails />}
        />

        {/* ADMIN RESULTS */}
        <Route
        path="/admin/results"
        element={<AdminResults />}
        />

        {/* ADMIN RESULT DETAILS */}
        <Route
        path="/admin/results/:attemptId"
        element={<AdminResultDetails />}
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App