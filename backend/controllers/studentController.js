
const pool = require("../config/db");

// 1. Add Student
const addStudent = async (req, res) => {
    const {
        roll_number,
        name,
        email,
        phone,
        course,
        semester
    } = req.body;

    // Required field validation
    if (!roll_number || !name || !email || !course || !semester) {
        return res.status(400).json({
            message: "Please fill all required fields."
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        });
    }

    // Phone validation: optional, but if entered, exactly 10 digits
    if (phone && !/^\d{10}$/.test(phone)) {
        return res.status(400).json({
            message: "Phone number must contain exactly 10 digits."
        });
    }

    try {
        // Check duplicate roll number or email
        const existingStudent = await pool.query(
            `SELECT id FROM students
             WHERE roll_number = $1 OR LOWER(email) = LOWER($2)`,
            [roll_number.trim(), email.trim()]
        );

        if (existingStudent.rows.length > 0) {
            return res.status(409).json({
                message: "Student with this roll number or email already exists."
            });
        }

        const result = await pool.query(
            `INSERT INTO students
            (roll_number, name, email, phone, course, semester)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                roll_number.trim(),
                name.trim(),
                email.trim(),
                phone || null,
                course.trim(),
                Number(semester)
            ]
        );

        return res.status(201).json({
            message: "Student added successfully!",
            student: result.rows[0]
        });

    } catch (error) {
        console.error("Add student error:", error);

        return res.status(500).json({
            message: "Unable to add student."
        });
    }
};
// 2. Get All Students
const getStudents = async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM students ORDER BY id DESC"
        );

        res.status(200).json(result.rows);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Update Student
const updateStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            roll_number,
            name,
            email,
            phone,
            course,
            semester
        } = req.body;

        const result = await pool.query(
            `UPDATE students SET
            roll_number = $1,
            name = $2,
            email = $3,
            phone = $4,
            course = $5,
            semester = $6
            WHERE id = $7
            RETURNING *`,
            [roll_number, name, email, phone, course, semester, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student updated successfully",
            student: result.rows[0]
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. Delete Student
const deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM students WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        res.status(200).json({
            message: "Student deleted successfully"
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    addStudent,
    getStudents,
    updateStudent,
    deleteStudent
};
