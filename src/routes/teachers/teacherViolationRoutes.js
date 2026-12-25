import express from "express";

import teacherViolationController from "../../controllers/teachers/teacherViolationController.js";

import authenticateToken from "../../middlewares/authMiddleware.js";
import authorizeTeacher from "../../middlewares/authorizeTeacher.js";

const router = express.Router();

// Semua endpoint hanya dapat diakses oleh guru.
router.use(authenticateToken, authorizeTeacher);

// Pilihan data form pencatatan pelanggaran.
router.get("/options", teacherViolationController.getViolationOptions);
router.get("/students/:classId", teacherViolationController.getStudentsByClass);
router.get("/history/options", teacherViolationController.getHistoryOptions);
router.get("/history", teacherViolationController.getViolationHistory);
router.post("/", teacherViolationController.createViolation);

export default router;
