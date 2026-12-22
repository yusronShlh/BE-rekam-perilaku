import db from "../models/index.js";

const { ViolationCategory, ViolationType } = db;

// Mengambil seluruh kategori pelanggaran beserta jumlah jenis pelanggarannya.
async function getAllCategories() {
  // Mengambil seluruh kategori.
  const categories = await ViolationCategory.findAll({
    order: [["id", "ASC"]],
  });

  // Menghitung jumlah jenis pelanggaran untuk setiap kategori.
  const violationTypeCounts = await ViolationType.findAll({
    attributes: [
      "categoryId",
      [db.sequelize.fn("COUNT", db.sequelize.col("id")), "count"],
    ],
    group: ["categoryId"],
    raw: true,
  });

  // Membuat pemetaan ID kategori dan jumlah jenis pelanggarannya.
  const countMap = {};

  violationTypeCounts.forEach((item) => {
    countMap[item.categoryId] = Number(item.count);
  });

  // Menambahkan violationTypeCount ke setiap kategori.
  const data = categories.map((category) => ({
    ...category.toJSON(),
    violationTypeCount: countMap[category.id] || 0,
  }));

  return {
    total: data.length,
    data,
  };
}

// Mengambil detail kategori berdasarkan ID.
async function getCategoryById(id) {
  return ViolationCategory.findByPk(id);
}

// Menambahkan kategori.
async function createCategory(data) {
  return ViolationCategory.create({
    status: data.status.trim(),
    weight: data.weight.trim(),
    followUp: data.followUp.trim(),
  });
}

// Mengedit kategori.
async function updateCategory(id, data) {
  const category = await ViolationCategory.findByPk(id);

  if (!category) {
    return null;
  }

  category.status = data.status.trim();
  category.weight = data.weight.trim();
  category.followUp = data.followUp.trim();

  await category.save();

  return category;
}

// Menghapus kategori.
async function deleteCategory(id) {
  const category = await ViolationCategory.findByPk(id);

  if (!category) {
    return null;
  }

  /*
   * Pemeriksaan penggunaan kategori.
   *
   * Model ViolationType akan ditambahkan saat kita membuat
   * modul Jenis Pelanggaran.
   *
   * Nanti model tersebut perlu memiliki field categoryId.
   */
  if (db.ViolationType) {
    const usageCount = await db.ViolationType.count({
      where: {
        categoryId: id,
      },
    });

    if (usageCount > 0) {
      const error = new Error(
        "Kategori tidak dapat dihapus karena masih digunakan oleh jenis pelanggaran",
      );

      error.status = 409;
      throw error;
    }
  }

  await category.destroy();

  return category;
}

export default {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
