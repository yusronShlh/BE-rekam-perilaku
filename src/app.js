import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import violationCategoryRoutes from "./routes/violationCategoryRoutes.js";
import violationTypeRoutes from "./routes/violationTypeRoutes.js";
import violationRoutes from "./routes/violationRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

import teacherViolationRoutes from "./routes/teachers/teacherViolationRoutes.js";
import teacherStudentRoutes from "./routes/teachers/teacherStudentRoutes.js";
import teacherDashboardRoutes from "./routes/teachers/teacherDashboardRoutes.js";

import { STUDENT_PHOTO_DIR, TEACHER_PHOTO_DIR } from "./config/upload.js";

const app = express();

// Konfigurasi CORS
app.use(
  cors({
    origin: [
      "http://100.85.18.75:5500",
      "http://127.0.0.1:5500",
      "http://localhost:5500",
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file foto guru dan siswa.
app.use("/teacher-profile", express.static(TEACHER_PHOTO_DIR));
app.use("/student-profile", express.static(STUDENT_PHOTO_DIR));

// API Routes.
app.use("/api/auth", authRoutes);

// ROUTE KHUSUS GURU
app.use("/api/teachers/dashboard", teacherDashboardRoutes);
app.use("/api/teachers/violations", teacherViolationRoutes);
app.use("/api/teachers/students", teacherStudentRoutes);

// ROUTES ADMIN.
app.use("/api/teachers", teacherRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/violation-categories", violationCategoryRoutes);
app.use("/api/violation-types", violationTypeRoutes);
app.use("/api/violations", violationRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health Check.
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Rekam Perilaku API is running!",
    timestamp: new Date().toISOString(),
  });
});

// Global Error Handler.
app.use((err, req, res, next) => {
  console.error("API ERROR:", err);

  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran foto maksimal 5 MB"
        : "Terjadi kesalahan saat mengunggah foto";

    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({
      success: false,
      message:
        "Data sudah terdaftar atau terdapat data yang menggunakan nilai tersebut",
    });
  }

  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res.status(409).json({
      success: false,
      message: "Data tidak dapat dihapus karena masih digunakan oleh data lain",
    });
  }

  if (err.message?.startsWith("Format foto")) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message:
      err.status && err.status < 500
        ? err.message
        : "Terjadi kesalahan pada server",
  });
});

export default app;
