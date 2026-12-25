import "../../models/index.js";

import Violation from "../../models/violation.js";
import ViolationType from "../../models/violationType.js";
import ViolationCategory from "../../models/violationCategory.js";
import Classroom from "../../models/classroom.js";
import Student from "../../models/student.js";
import Teacher from "../../models/teacher.js";

import { getTodayDate } from "../../utils/dateHelper.js";
import path from "path";

const PORT = process.env.PORT || 5000;
const TAILSCALE_HOST = process.env.TAILSCALE_HOST;

// URL foto siswa yang bisa diakses melalui jaringan Tailscale.
function getStudentPhotoUrl(photoPath) {
  if (!photoPath) return null;

  const filename = path.basename(photoPath);

  if (!TAILSCALE_HOST) {
    return null;
  }

  return `http://${TAILSCALE_HOST}:${PORT}/student-profile/${encodeURIComponent(filename)}`;
}

// Mengambil ringkasan jumlah pelanggaran berdasarkan kategori.
async function getViolationSummary() {
  const categories = await ViolationCategory.findAll({
    attributes: ["id", "status", "weight", "followUp"],
    order: [["id", "ASC"]],
  });

  // Ambil kategori dari setiap jenis pelanggaran yang tercatat.
  const violations = await Violation.findAll({
    attributes: ["id"],
    include: [
      {
        model: ViolationType,
        as: "violationType",
        attributes: ["id"],
        include: [
          {
            model: ViolationCategory,
            as: "category",
            attributes: ["id"],
            required: true,
          },
        ],
        required: true,
      },
    ],
  });

  const categoryCounts = {};

  for (const category of categories) {
    categoryCounts[category.id] = 0;
  }

  for (const violation of violations) {
    const categoryId = violation.violationType?.category?.id;

    if (categoryId && categoryCounts[categoryId] !== undefined) {
      categoryCounts[categoryId]++;
    }
  }

  return {
    total: violations.length,
    data: categories.map((category) => ({
      id: category.id,
      status: category.status,
      weight: category.weight,
      followUp: category.followUp,
      totalViolations: categoryCounts[category.id] || 0,
    })),
  };
}

// Mengambil pelanggaran yang tanggalnya sama dengan hari ini.
async function getTodayViolations() {
  const today = getTodayDate();

  const violations = await Violation.findAll({
    where: {
      date: today,
    },
    include: [
      {
        model: Classroom,
        as: "classroom",
        attributes: ["id", "name"],
      },
      {
        model: Student,
        as: "student",
        attributes: ["id", "nisn", "fullName", "photoPath"],
      },
      {
        model: ViolationType,
        as: "violationType",
        attributes: ["id", "name", "description"],
        include: [
          {
            model: ViolationCategory,
            as: "category",
            attributes: ["id", "status", "weight", "followUp"],
          },
        ],
      },
      {
        model: Teacher,
        as: "reportingTeacher",
        attributes: ["id", "fullName"],
      },
    ],
    order: [["id", "DESC"]],
  });

  const data = violations.map((violation) => {
    const item = violation.toJSON();

    if (item.student) {
      item.student.photoUrl = getStudentPhotoUrl(item.student.photoPath);

      delete item.student.photoPath;
    }

    return item;
  });

  return {
    date: today,
    total: data.length,
    data,
  };
}

// Dashboard guru.
async function getTeacherDashboard() {
  const [summary, todayViolations] = await Promise.all([
    getViolationSummary(),
    getTodayViolations(),
  ]);

  return {
    summary,
    todayViolations,
  };
}

export default {
  getTeacherDashboard,
};
