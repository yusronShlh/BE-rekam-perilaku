import express from "express";

import teacherStudentController from "../../controllers/teachers/teacherStudentController.js";

import authenticateToken from "../../middlewares/authMiddleware.js";
import authorizeTeacher from "../../middlewares/authorizeTeacher.js";

const router = express.Router();

// Semua endpoint hanya dapat diakses oleh guru.
router.use(authenticateToken, authorizeTeacher);

// Mengambil daftar kelas.
router.get("/classes", teacherStudentController.getAllClasses);

// Mencari siswa dari seluruh kelas.
// Letakkan sebelum route class agar struktur route tetap jelas.
router.get("/search", teacherStudentController.searchStudents);

// Mengambil siswa berdasarkan kelas.
router.get("/class/:classId", teacherStudentController.getStudentsByClass);

export default router;
