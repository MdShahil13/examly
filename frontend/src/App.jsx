import { BrowserRouter, Routes, Route } from "react-router-dom"

import Landing from "./pages/Landing"
import Dashboard from "./pages/Dashboard"
import Instructions from "./pages/Instructions"
import Exam from "./pages/Exam"
import Result from "./pages/Result"
import ExamSelection from "./pages/ExamSelection"
import MockTests from "./pages/MockTests"
import Login from "./pages/Login"

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route path="/" element={<Landing />} />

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

        <Route path="/login" element={<Login />} />

      </Routes>

    </BrowserRouter>
  )
}

export default App


