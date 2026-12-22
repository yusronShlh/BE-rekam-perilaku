import { Op } from "sequelize";
import db from "../models/index.js";

// Menghasilkan rentang tanggal satu bulan kalender.
function getMonthDateRange(month) {
  const [year, monthNumber] = month.split("-").map(Number);

  const startDate = `${month}-01`;
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const endDate = `${month}-${String(lastDay).padStart(2, "0")}`;

  return { startDate, endDate };
}

// Mengambil seluruh data yang dibutuhkan dashboard admin.
async function getAdminDashboard(month) {
  const { startDate, endDate } = getMonthDateRange(month);

  const { Student, Violation, ViolationCategory, ViolationType } = db;

  // Ambil data dashboard secara paralel.
  const [
    totalStudents,
    categories,
    violationTypes,
    violationCounts,
    recentViolations,
  ] = await Promise.all([
    // Total seluruh siswa, tanpa filter kelas.
    Student.count(),

    // Seluruh kategori, termasuk yang belum memiliki pelanggaran.
    ViolationCategory.findAll({
      order: [["id", "ASC"]],
    }),

    // Seluruh jenis pelanggaran beserta kategorinya.
    ViolationType.findAll({
      include: [
        {
          model: ViolationCategory,
          as: "category",
          attributes: ["id", "status", "weight"],
        },
      ],
      order: [["name", "ASC"]],
    }),

    // Jumlah pelanggaran berdasarkan jenis pada bulan terpilih.
    Violation.findAll({
      attributes: [
        "violationTypeId",
        [db.sequelize.fn("COUNT", db.sequelize.col("id")), "total"],
      ],
      where: {
        date: {
          [Op.between]: [startDate, endDate],
        },
      },
      group: ["violationTypeId"],
      raw: true,
    }),

    // Lima pelanggaran terbaru dari seluruh riwayat.
    Violation.findAll({
      include: [
        {
          model: db.Classroom,
          as: "classroom",
        },
        {
          model: Student,
          as: "student",
        },
        {
          model: ViolationType,
          as: "violationType",
          include: [
            {
              model: ViolationCategory,
              as: "category",
            },
          ],
        },
        {
          model: db.Teacher,
          as: "reportingTeacher",
        },
      ],
      order: [
        ["date", "DESC"],
        ["id", "DESC"],
      ],
      limit: 5,
    }),
  ]);

  // Buat peta jumlah pelanggaran berdasarkan jenis.
  const countByType = new Map(
    violationCounts.map((item) => [
      Number(item.violationTypeId),
      Number(item.total),
    ]),
  );

  // Statistik semua jenis pelanggaran.
  const violationsByType = violationTypes.map((type) => ({
    id: type.id,
    name: type.name,
    categoryId: type.categoryId,
    category: type.category,
    total: countByType.get(Number(type.id)) || 0,
  }));

  // Siapkan jumlah awal untuk setiap kategori.
  const countByCategory = new Map(
    categories.map((category) => [Number(category.id), 0]),
  );

  // Akumulasi jumlah pelanggaran berdasarkan kategori.
  for (const type of violationTypes) {
    const typeTotal = countByType.get(Number(type.id)) || 0;
    const categoryId = Number(type.categoryId);

    if (countByCategory.has(categoryId)) {
      countByCategory.set(
        categoryId,
        countByCategory.get(categoryId) + typeTotal,
      );
    }
  }

  const totalViolations = violationCounts.reduce(
    (total, item) => total + Number(item.total),
    0,
  );

  // Statistik kategori beserta persentasenya.
  const violationsByCategory = categories.map((category) => {
    const total = countByCategory.get(Number(category.id)) || 0;

    const percentage =
      totalViolations > 0
        ? Number(((total / totalViolations) * 100).toFixed(2))
        : 0;

    return {
      id: category.id,
      status: category.status,
      weight: category.weight,
      total,
      percentage,
    };
  });

  return {
    month,
    period: {
      startDate,
      endDate,
    },
    totalStudents,
    totalViolations,
    violationsByCategory,
    violationsByType,
    recentViolations,
  };
}

export default {
  getAdminDashboard,
};
