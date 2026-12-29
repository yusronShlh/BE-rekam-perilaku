import { Op } from "sequelize";
import path from "path";

import db from "../models/index.js";

import {
  getTodayDate,
  isWithinOneMonth,
  isValidDateString,
  getDefaultDateRange,
} from "../utils/dateHelper.js";

const {
  Violation,
  Classroom,
  Student,
  Teacher,
  ViolationType,
  ViolationCategory,
} = db;

const PORT = process.env.PORT || 5000;

const PHOTO_BASE_URL = process.env.TAILSCALE_HOST
  ? `http://${process.env.TAILSCALE_HOST}:${PORT}`
  : process.env.BASE_URL;

function createError(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// Mengubah photoPath menjadi photoUrl.
function getStudentPhotoUrl(photoPath) {
  if (!photoPath) return null;

  const filename = path.basename(photoPath);

  return `${PHOTO_BASE_URL}/student-profile/${encodeURIComponent(filename)}`;
}

// Format data pelanggaran agar tidak mengirim photoPath.
function formatViolation(violation) {
  if (!violation) return null;

  const result = violation.toJSON();

  if (result.student) {
    result.student.photoUrl = getStudentPhotoUrl(result.student.photoPath);

    delete result.student.photoPath;
  }

  return result;
}

function getViolationIncludes() {
  return [
    {
      model: Classroom,
      as: "classroom",
      attributes: ["id", "name"],
      required: true,
    },
    {
      model: Student,
      as: "student",
      attributes: ["id", "nisn", "fullName", "photoPath"],
      required: true,
    },
    {
      model: ViolationType,
      as: "violationType",
      attributes: ["id", "name", "description"],
      required: true,
      include: [
        {
          model: ViolationCategory,
          as: "category",
          attributes: ["id", "status", "weight", "followUp"],
          required: true,
        },
      ],
    },
    {
      model: Teacher,
      as: "reportingTeacher",
      attributes: ["id", "fullName", "nip"],
      required: true,
    },
  ];
}

async function getViolationOptions() {
  const [classes, violationTypes, teachers] = await Promise.all([
    Classroom.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
    }),

    ViolationType.findAll({
      attributes: ["id", "name", "categoryId"],
      include: [
        {
          model: ViolationCategory,
          as: "category",
          attributes: ["id", "status", "weight"],
          required: true,
        },
      ],
      order: [["name", "ASC"]],
    }),

    Teacher.findAll({
      attributes: ["id", "fullName", "nip"],
      order: [["fullName", "ASC"]],
    }),
  ]);

  return {
    classes,
    violationTypes,
    teachers,
  };
}

async function getAllViolations(filters = {}) {
  const today = getTodayDate();

  let { startDate, endDate, classId } = filters;

  if (startDate === undefined && endDate === undefined) {
    const defaultRange = getDefaultDateRange();

    startDate = defaultRange.startDate;
    endDate = defaultRange.endDate;
  } else {
    if (!startDate || !endDate) {
      throw createError("Tanggal awal dan tanggal akhir wajib diisi bersamaan");
    }

    if (!isValidDateString(startDate) || !isValidDateString(endDate)) {
      throw createError("Format tanggal harus YYYY-MM-DD");
    }

    if (startDate > endDate) {
      throw createError("Tanggal awal tidak boleh melebihi tanggal akhir");
    }

    if (endDate > today) {
      throw createError("Tanggal akhir tidak boleh melebihi hari ini");
    }

    if (!isWithinOneMonth(startDate, endDate)) {
      throw createError("Rentang tanggal maksimal satu bulan");
    }
  }

  const where = {
    date: {
      [Op.between]: [startDate, endDate],
    },
  };

  if (classId !== undefined && classId !== null) {
    const classroom = await Classroom.findByPk(classId);

    if (!classroom) {
      throw createError("Kelas tidak ditemukan", 404);
    }

    where.classroomId = classId;
  }

  const violations = await Violation.findAll({
    where,
    include: getViolationIncludes(),
    order: [
      ["date", "DESC"],
      ["id", "DESC"],
    ],
  });

  return {
    total: violations.length,
    startDate,
    endDate,
    classId: classId ?? null,
    data: violations.map(formatViolation),
  };
}

async function getViolationById(id) {
  const violation = await Violation.findByPk(id, {
    include: getViolationIncludes(),
  });

  return formatViolation(violation);
}

async function validateViolationRelations(data) {
  const [classroom, student, violationType, teacher] = await Promise.all([
    Classroom.findByPk(data.classroomId),
    Student.findByPk(data.studentId),
    ViolationType.findByPk(data.violationTypeId),
    Teacher.findByPk(data.teacherId),
  ]);

  if (!classroom) {
    throw createError("Kelas tidak ditemukan", 404);
  }

  if (!student) {
    throw createError("Data siswa tidak ditemukan", 404);
  }

  if (!violationType) {
    throw createError("Jenis pelanggaran tidak ditemukan", 404);
  }

  if (!teacher) {
    throw createError("Data guru pelapor tidak ditemukan", 404);
  }

  if (Number(student.classroomId) !== Number(data.classroomId)) {
    throw createError("Siswa tidak terdaftar di kelas yang dipilih");
  }
}

async function createViolation(data) {
  await validateViolationRelations(data);

  const violation = await Violation.create({
    date: data.date,
    classroomId: data.classroomId,
    studentId: data.studentId,
    violationTypeId: data.violationTypeId,
    teacherId: data.teacherId,
  });

  return getViolationById(violation.id);
}

async function updateViolation(id, data) {
  const violation = await Violation.findByPk(id);

  if (!violation) {
    return null;
  }

  await validateViolationRelations(data);

  violation.date = data.date;
  violation.classroomId = data.classroomId;
  violation.studentId = data.studentId;
  violation.violationTypeId = data.violationTypeId;
  violation.teacherId = data.teacherId;

  await violation.save();

  return getViolationById(violation.id);
}

async function deleteViolation(id) {
  const violation = await Violation.findByPk(id);

  if (!violation) {
    return null;
  }

  await violation.destroy();

  return violation;
}

export default {
  getViolationOptions,
  getAllViolations,
  getViolationById,
  createViolation,
  updateViolation,
  deleteViolation,
};
