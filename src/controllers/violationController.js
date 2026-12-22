import violationService from "../services/violationService.js";

import { getTodayDate, isValidDateString } from "../utils/dateHelper.js";

// Validasi ID.
function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Validasi data form.
function validateViolationData(body) {
  const errors = [];

  const { date, classroomId, studentId, violationTypeId, teacherId } = body;

  // Validasi tanggal.
  if (!date) {
    errors.push("Tanggal pelanggaran wajib diisi");
  } else if (!isValidDateString(date)) {
    errors.push("Format tanggal harus YYYY-MM-DD");
  } else if (date > getTodayDate()) {
    errors.push("Tanggal pelanggaran tidak boleh melebihi hari ini");
  }

  // Validasi kelas.
  if (!isValidId(classroomId)) {
    errors.push("Kelas wajib dipilih");
  }

  // Validasi siswa.
  if (!isValidId(studentId)) {
    errors.push("Nama siswa wajib dipilih");
  }

  // Validasi jenis pelanggaran.
  if (!isValidId(violationTypeId)) {
    errors.push("Jenis pelanggaran wajib dipilih");
  }

  // Validasi guru pelapor.
  if (!isValidId(teacherId)) {
    errors.push("Guru pelapor wajib dipilih");
  }

  return errors;
}

// GET /api/violations/options
async function getViolationOptions(req, res, next) {
  try {
    const result = await violationService.getViolationOptions();

    return res.status(200).json({
      message: "Data form pelanggaran berhasil diambil",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/violations
// GET /api/violations?startDate=2026-11-20&endDate=2026-12-20
// GET /api/violations?classId=1
// GET /api/violations?startDate=2026-11-20&endDate=2026-12-20&classId=1
async function getAllViolations(req, res, next) {
  try {
    let classId = null;

    if (req.query.classId !== undefined) {
      if (!isValidId(req.query.classId)) {
        return res.status(400).json({
          message: "ID kelas tidak valid",
        });
      }

      classId = Number(req.query.classId);
    }

    const result = await violationService.getAllViolations({
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      classId,
    });

    return res.status(200).json({
      message: "Data pelanggaran berhasil diambil",
      total: result.total,
      filters: {
        startDate: result.startDate,
        endDate: result.endDate,
        classId: result.classId,
      },
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/violations/:id
async function getViolationById(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID pelanggaran tidak valid",
      });
    }

    const violation = await violationService.getViolationById(
      Number(req.params.id),
    );

    if (!violation) {
      return res.status(404).json({
        message: "Data pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Detail pelanggaran berhasil diambil",
      data: violation,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/violations
async function createViolation(req, res, next) {
  try {
    const errors = validateViolationData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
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
      message: "Data pelanggaran berhasil ditambahkan",
      data: violation,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/violations/:id
async function updateViolation(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID pelanggaran tidak valid",
      });
    }

    const errors = validateViolationData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const violation = await violationService.updateViolation(
      Number(req.params.id),
      {
        date: req.body.date,
        classroomId: Number(req.body.classroomId),
        studentId: Number(req.body.studentId),
        violationTypeId: Number(req.body.violationTypeId),
        teacherId: Number(req.body.teacherId),
      },
    );

    if (!violation) {
      return res.status(404).json({
        message: "Data pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data pelanggaran berhasil diperbarui",
      data: violation,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/violations/:id
async function deleteViolation(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID pelanggaran tidak valid",
      });
    }

    const violation = await violationService.deleteViolation(
      Number(req.params.id),
    );

    if (!violation) {
      return res.status(404).json({
        message: "Data pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Data pelanggaran berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getViolationOptions,
  getAllViolations,
  getViolationById,
  createViolation,
  updateViolation,
  deleteViolation,
};
