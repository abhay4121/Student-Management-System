
const express = require("express");
const router = express.Router();

const {
    addStudent,
    getStudents,
    updateStudent,
    deleteStudent
} = require("../controllers/studentController");

// POST - Add student
router.post("/", addStudent);

// GET - Get all students
router.get("/", getStudents);

// PUT - Update student
router.put("/:id", updateStudent);

// DELETE - Delete student
router.delete("/:id", deleteStudent);

module.exports = router;
