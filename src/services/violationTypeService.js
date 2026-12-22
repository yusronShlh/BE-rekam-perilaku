import db from "../models/index.js";

const { ViolationType, ViolationCategory } = db;

// Mengambil seluruh jenis pelanggaran.
// Bisa difilter menggunakan categoryId.
async function getAllViolationTypes(categoryId = null) {
  const where = {};

  if (categoryId !== null) {
    where.categoryId = categoryId;
  }

  const violationTypes = await ViolationType.findAll({
    where,
    include: [
      {
        model: ViolationCategory,
        as: "category",
        attributes: ["id", "status", "weight", "followUp"],
        required: true,
      },
    ],
    order: [["name", "ASC"]],
  });

  return {
    total: violationTypes.length,
    data: violationTypes,
  };
}

// Mengambil detail berdasarkan ID.
async function getViolationTypeById(id) {
  return ViolationType.findByPk(id, {
    include: [
      {
        model: ViolationCategory,
        as: "category",
        attributes: ["id", "status", "weight", "followUp"],
        required: true,
      },
    ],
  });
}

// Memastikan kategori tersedia.
async function validateCategory(categoryId) {
  const category = await ViolationCategory.findByPk(categoryId);

  if (!category) {
    const error = new Error("Kategori pelanggaran tidak ditemukan");
    error.status = 404;
    throw error;
  }

  return category;
}

// Menambahkan jenis pelanggaran.
async function createViolationType(data) {
  await validateCategory(data.categoryId);

  const violationType = await ViolationType.create({
    name: data.name.trim(),
    categoryId: data.categoryId,
    description: data.description.trim(),
  });

  return getViolationTypeById(violationType.id);
}

// Mengedit jenis pelanggaran.
async function updateViolationType(id, data) {
  const violationType = await ViolationType.findByPk(id);

  if (!violationType) {
    return null;
  }

  await validateCategory(data.categoryId);

  violationType.name = data.name.trim();
  violationType.categoryId = data.categoryId;
  violationType.description = data.description.trim();

  await violationType.save();

  return getViolationTypeById(violationType.id);
}

// Menghapus jenis pelanggaran.
async function deleteViolationType(id) {
  const violationType = await ViolationType.findByPk(id);

  if (!violationType) {
    return null;
  }

  await violationType.destroy();

  return violationType;
}

export default {
  getAllViolationTypes,
  getViolationTypeById,
  createViolationType,
  updateViolationType,
  deleteViolationType,
};
