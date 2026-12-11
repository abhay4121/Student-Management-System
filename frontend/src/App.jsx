
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    roll_number: "",
    name: "",
    email: "",
    phone: "",
    course: "",
    semester: "1"
  });

  // Fetch students
  const fetchStudents = async () => {
    try {
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (error) {
      setMessage("Unable to load students. Check backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle form input
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(`${API}/${editingId}`, form);
        setMessage("Student updated successfully!");
      } else {
        await axios.post(API, form);
        setMessage("Student added successfully!");
      }

      resetForm();
      fetchStudents();

    } catch (error) {
      setMessage(
        error.response?.data?.error || "Something went wrong."
      );
    }
  };

  // Edit student
  const handleEdit = (student) => {
    setEditingId(student.id);

    setForm({
      roll_number: student.roll_number,
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      course: student.course,
      semester: String(student.semester)
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete student
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this student?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      setMessage("Student deleted successfully!");
      fetchStudents();
    } catch (error) {
      setMessage("Unable to delete student.");
    }
  };

  // Reset form
  const resetForm = () => {
    setEditingId(null);

    setForm({
      roll_number: "",
      name: "",
      email: "",
      phone: "",
      course: "",
      semester: "1"
    });
  };

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <div>
            <h2>StudentHub</h2>
            <span>Student Management System</span>
          </div>
        </div>
        <span className="admin-label">Administrator</span>
      </header>

      <main className="container">
        <section className="welcome">
          <div>
            <p className="eyebrow">ADMIN DASHBOARD</p>
            <h1>Student Management</h1>
            <p>Manage your student records in one place.</p>
          </div>
          <div className="total-card">
            <span>Total Students</span>
            <strong>{students.length}</strong>
          </div>
        </section>

        {message && (
          <div className="message">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="form-card">
          <div className="section-heading">
            <div>
              <h2>{editingId ? "Update Student" : "Add New Student"}</h2>
              <p>Enter the student's academic and personal details.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="field">
                <label>Roll Number *</label>
                <input
                  name="roll_number"
                  value={form.roll_number}
                  onChange={handleChange}
                  placeholder="Enter roll number"
                  required
                />
              </div>

              <div className="field">
                <label>Full Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  required
                />
              </div>

              <div className="field">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="student@example.com"
                  required
                />
              </div>

              <div className="field">
                <label>Phone Number</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
              </div>

              <div className="field">
                <label>Course *</label>
                <input
                  name="course"
                  value={form.course}
                  onChange={handleChange}
                  placeholder="e.g. MCA, BSc IT"
                  required
                />
              </div>

              <div className="field">
                <label>Semester *</label>
                <select
                  name="semester"
                  value={form.semester}
                  onChange={handleChange}
                  required
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      Semester {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}

              <button type="submit" className="primary-btn">
                {editingId ? "Update Student" : "+ Add Student"}
              </button>
            </div>
          </form>
        </section>

        <section className="table-card">
          <div className="section-heading">
            <div>
              <h2>Student Records</h2>
              <p>View and manage registered students.</p>
            </div>
            <span className="record-count">
              {students.length} Records
            </span>
          </div>

          {loading ? (
            <p className="empty">Loading students...</p>
          ) : students.length === 0 ? (
            <p className="empty">No students found. Add your first student!</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Roll No.</th>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Semester</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td>{student.roll_number}</td>
                      <td className="student-name">{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.course}</td>
                      <td>{student.semester}</td>
                      <td>
                        <div className="actions">
                          <button
                            className="edit-btn"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>
                          <button
                            className="delete-btn"
                            onClick={() => handleDelete(student.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          StudentHub © 2026 | Student Management System
        </footer>
      </main>
    </div>
  );
}

export default App;
