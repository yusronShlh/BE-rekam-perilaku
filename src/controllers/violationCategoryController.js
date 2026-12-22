import violationCategoryService from "../services/violationCategoryService.js";

function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Validasi form kategori.
function validateCategoryData(body) {
  const errors = [];

  const { status, weight, followUp } = body;

  if (!status || !status.trim()) {
    errors.push("Status pelanggaran wajib diisi");
  }

  if (!weight || !weight.trim()) {
    errors.push("Bobot pelanggaran wajib diisi");
  }

  if (!followUp || !followUp.trim()) {
    errors.push("Tindak lanjut wajib diisi");
  }

  return errors;
}

// GET /api/violation-categories
async function getAllCategories(req, res, next) {
  try {
    const result = await violationCategoryService.getAllCategories();

    return res.status(200).json({
      message: "Data kategori pelanggaran berhasil diambil",
      total: result.total,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/violation-categories/:id
async function getCategoryById(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID kategori tidak valid",
      });
    }

    const category = await violationCategoryService.getCategoryById(
      Number(req.params.id),
    );

    if (!category) {
      return res.status(404).json({
        message: "Kategori pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Detail kategori berhasil diambil",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/violation-categories
async function createCategory(req, res, next) {
  try {
    const errors = validateCategoryData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const category = await violationCategoryService.createCategory(req.body);

    return res.status(201).json({
      message: "Kategori pelanggaran berhasil ditambahkan",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/violation-categories/:id
async function updateCategory(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID kategori tidak valid",
      });
    }

    const errors = validateCategoryData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const category = await violationCategoryService.updateCategory(
      Number(req.params.id),
      req.body,
    );

    if (!category) {
      return res.status(404).json({
        message: "Kategori pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Kategori pelanggaran berhasil diperbarui",
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/violation-categories/:id
async function deleteCategory(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID kategori tidak valid",
      });
    }

    const category = await violationCategoryService.deleteCategory(
      Number(req.params.id),
    );

    if (!category) {
      return res.status(404).json({
        message: "Kategori pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Kategori pelanggaran berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};
