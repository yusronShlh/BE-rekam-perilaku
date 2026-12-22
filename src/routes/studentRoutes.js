import express from "express";

import studentController from "../controllers/studentController.js";
import authenticateToken from "../middlewares/authMiddleware.js";
import authorizeAdmin from "../middlewares/authorizeAdmin.js";
import studentUploadMiddleware from "../middlewares/studentUploadMiddleware.js";

const router = express.Router();

router.use(authenticateToken, authorizeAdmin);

// Daftar siswa berdasarkan kelas.
router.get("/class/:classId", studentController.getStudentsByClass);

// Detail siswa.
router.get("/:id", studentController.getStudentById);

// Tambah siswa.
router.post(
  "/",
  studentUploadMiddleware.single("photo"),
  studentController.createStudent,
);

// Edit siswa.
router.put(
  "/:id",
  studentUploadMiddleware.single("photo"),
  studentController.updateStudent,
);

// Hapus siswa.
router.delete("/:id", studentController.deleteStudent);

export default router;
