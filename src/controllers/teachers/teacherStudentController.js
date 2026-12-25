import { basename } from "node:path";

import studentService from "../../services/studentService.js";

// Base URL aplikasi.
const BASE_URL = (process.env.BASE_URL || "").replace(/\/+$/, "");

// Format data siswa untuk response API.
function formatStudent(student) {
  const data = student.toJSON();

  const photoUrl = data.photoPath
    ? `${BASE_URL}/student-profile/${encodeURIComponent(
        basename(data.photoPath),
      )}`
    : null;

  const { photoPath, ...studentData } = data;

  return {
    ...studentData,
    photoUrl,
  };
}

// GET /api/teachers/students/classes
async function getAllClasses(req, res, next) {
  try {
    const classes = await studentService.getAllClasses();

    return res.status(200).json({
      success: true,
      message: "Daftar kelas berhasil diambil",
      total: classes.length,
      data: classes,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/teachers/students/class/:classId
async function getStudentsByClass(req, res, next) {
  try {
    const classId = Number(req.params.classId);

    if (!Number.isInteger(classId) || classId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID kelas tidak valid",
      });
    }

    const result = await studentService.getStudentsByClass(classId);

    return res.status(200).json({
      success: true,
      message: "Daftar siswa berhasil diambil",
      classroom: result.classroom,
      total: result.total,
      data: result.data.map(formatStudent),
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/teachers/students/search?q=...
async function searchStudents(req, res, next) {
  try {
    const keyword = req.query.q;

    if (typeof keyword !== "string" || keyword.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Pencarian minimal 2 karakter",
      });
    }

    if (keyword.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Pencarian maksimal 100 karakter",
      });
    }

    const result = await studentService.searchStudents(keyword);

    // Jika siswa tidak ditemukan.
    if (result.total === 0) {
      return res.status(404).json({
        success: false,
        message: "Siswa tidak ditemukan",
        keyword: result.keyword,
        total: 0,
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      message: "Hasil pencarian siswa berhasil diambil",
      keyword: result.keyword,
      total: result.total,
      data: result.data.map(formatStudent),
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getAllClasses,
  getStudentsByClass,
  searchStudents,
};
