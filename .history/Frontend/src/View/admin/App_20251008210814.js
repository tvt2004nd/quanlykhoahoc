import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./View/teacher/Login";
import Register from "./View/teacher/Register";
import AdminLayout from "./View/admin/layouts/AdminLayout";
import Dashboard from "./View/admin/pages/Dashboard";
import Students from "./View/admin/pages/Students";
import Teachers from "./View/admin/pages/Teachers";
import Courses from "./View/admin/pages/Courses";
import Statistics from "./View/admin/pages/Statistics";

function App() {
  return (
    <Router>
      <Routes>
        {/* Login / Register */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Admin Routes (sử dụng layout chung) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="students" element={<Students />} />
          <Route path="teachers" element={<Teachers />} />
          <Route path="courses" element={<Courses />} />
          <Route path="statistics" element={<Statistics />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
