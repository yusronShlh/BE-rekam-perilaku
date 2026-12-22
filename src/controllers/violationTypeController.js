import violationTypeService from "../services/violationTypeService.js";

function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

// Validasi data form.
function validateViolationTypeData(body) {
  const errors = [];

  const { name, categoryId, description } = body;

  if (!name || !name.trim()) {
    errors.push("Jenis pelanggaran wajib diisi");
  }

  if (name && name.trim().length > 150) {
    errors.push("Jenis pelanggaran maksimal 150 karakter");
  }

  if (
    !categoryId ||
    !Number.isInteger(Number(categoryId)) ||
    Number(categoryId) <= 0
  ) {
    errors.push("Kategori pelanggaran wajib dipilih");
  }

  if (!description || !description.trim()) {
    errors.push("Keterangan atau deskripsi wajib diisi");
  }

  return errors;
}

// GET /api/violation-types
// GET /api/violation-types?categoryId=1
async function getAllViolationTypes(req, res, next) {
  try {
    let categoryId = null;

    if (req.query.categoryId !== undefined) {
      if (!isValidId(req.query.categoryId)) {
        return res.status(400).json({
          message: "ID kategori tidak valid",
        });
      }

      categoryId = Number(req.query.categoryId);
    }

    const result = await violationTypeService.getAllViolationTypes(categoryId);

    return res.status(200).json({
      message: "Data jenis pelanggaran berhasil diambil",
      total: result.total,
      data: result.data,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/violation-types/:id
async function getViolationTypeById(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID jenis pelanggaran tidak valid",
      });
    }

    const violationType = await violationTypeService.getViolationTypeById(
      Number(req.params.id),
    );

    if (!violationType) {
      return res.status(404).json({
        message: "Jenis pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Detail jenis pelanggaran berhasil diambil",
      data: violationType,
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/violation-types
async function createViolationType(req, res, next) {
  try {
    const errors = validateViolationTypeData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const violationType = await violationTypeService.createViolationType({
      ...req.body,
      categoryId: Number(req.body.categoryId),
    });

    return res.status(201).json({
      message: "Jenis pelanggaran berhasil ditambahkan",
      data: violationType,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/violation-types/:id
async function updateViolationType(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID jenis pelanggaran tidak valid",
      });
    }

    const errors = validateViolationTypeData(req.body);

    if (errors.length > 0) {
      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const violationType = await violationTypeService.updateViolationType(
      Number(req.params.id),
      {
        ...req.body,
        categoryId: Number(req.body.categoryId),
      },
    );

    if (!violationType) {
      return res.status(404).json({
        message: "Jenis pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Jenis pelanggaran berhasil diperbarui",
      data: violationType,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/violation-types/:id
async function deleteViolationType(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID jenis pelanggaran tidak valid",
      });
    }

    const violationType = await violationTypeService.deleteViolationType(
      Number(req.params.id),
    );

    if (!violationType) {
      return res.status(404).json({
        message: "Jenis pelanggaran tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Jenis pelanggaran berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getAllViolationTypes,
  getViolationTypeById,
  createViolationType,
  updateViolationType,
  deleteViolationType,
};
