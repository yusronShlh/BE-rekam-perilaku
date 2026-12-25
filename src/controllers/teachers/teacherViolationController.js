import studentService from "../../services/studentService.js";
import violationService from "../../services/violationService.js";

import { getTodayDate, isValidDateString } from "../../utils/dateHelper.js";

// Validasi ID.
function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Validasi data form.
function validateViolationData(body) {
  const errors = [];

  const { date, classroomId, studentId, violationTypeId, teacherId } = body;

  if (!date) {
    errors.push("Tanggal pelanggaran wajib diisi");
  } else if (!isValidDateString(date)) {
    errors.push("Format tanggal harus YYYY-MM-DD");
  } else if (date > getTodayDate()) {
    errors.push("Tanggal pelanggaran tidak boleh melebihi hari ini");
  }

  if (!isValidId(classroomId)) {
    errors.push("Kelas wajib dipilih");
  }

  if (!isValidId(studentId)) {
    errors.push("Nama siswa wajib dipilih");
  }

  if (!isValidId(violationTypeId)) {
    errors.push("Jenis pelanggaran wajib dipilih");
  }

  if (!isValidId(teacherId)) {
    errors.push("Guru pelapor wajib dipilih");
  }

  return errors;
}

// GET /api/teachers/violations/options
async function getViolationOptions(req, res, next) {
  try {
    const result = await violationService.getViolationOptions();

    return res.status(200).json({
      success: true,
      message: "Data form pelanggaran berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/teachers/violations/students/:classId
async function getStudentsByClass(req, res, next) {
  try {
    const { classId } = req.params;

    if (!isValidId(classId)) {
      return res.status(400).json({
        success: false,
        message: "ID kelas tidak valid",
      });
    }

    const result = await studentService.getStudentsByClass(Number(classId));

    return res.status(200).json({
      success: true,
      message: "Data siswa berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/teachers/violations
async function createViolation(req, res, next) {
  try {
    const errors = validateViolationData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validasi gagal",
        errors,
      });
    }

    const violation = await violationService.createViolation({
      date: req.body.date,
      classroomId: Number(req.body.classroomId),
      studentId: Number(req.body.studentId),
      violationTypeId: Number(req.body.violationTypeId),
      teacherId: Number(req.body.teacherId),
    });

    return res.status(201).json({
      success: true,
      message: "Data pelanggaran berhasil ditambahkan",
      data: violation,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/teachers/violations/history/options
async function getHistoryOptions(req, res, next) {
  try {
    const result = await violationService.getViolationOptions();

    return res.status(200).json({
      success: true,
      message: "Pilihan filter riwayat pelanggaran berhasil diambil",
      data: {
        classes: result.classes,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/teachers/violations/history
async function getViolationHistory(req, res, next) {
  try {
    const { startDate, endDate, classId } = req.query;

    if (
      classId !== undefined &&
      (!isValidId(classId) || String(Number(classId)) !== classId)
    ) {
      return res.status(400).json({
        success: false,
        message: "ID kelas tidak valid",
      });
    }

    const filters = {};

    if (startDate !== undefined) {
      filters.startDate = startDate;
    }

    if (endDate !== undefined) {
      filters.endDate = endDate;
    }

    if (classId !== undefined) {
      filters.classId = Number(classId);
    }

    const result = await violationService.getAllViolations(filters);

    return res.status(200).json({
      success: true,
      message: "Riwayat pelanggaran berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getViolationOptions,
  getStudentsByClass,
  createViolation,
  getHistoryOptions,
  getViolationHistory,
};
