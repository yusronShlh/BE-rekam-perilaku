import classService from "../services/classService.js";

function isValidId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

function validateClassData(body) {
  const { name, teacherId } = body;

  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) {
    return "Nama kelas wajib diisi dan maksimal 100 karakter";
  }

  if (
    teacherId === undefined ||
    teacherId === null ||
    !/^\d+$/.test(String(teacherId)) ||
    Number(teacherId) <= 0
  ) {
    return "Wali kelas wajib dipilih";
  }

  return null;
}

// GET seluruh kelas.
async function getAllClasses(req, res) {
  const result = await classService.getAllClasses();

  return res.status(200).json({
    success: true,
    message: "Berhasil mendapatkan data kelas",
    total: result.total,
    data: result.data,
  });
}

// GET detail kelas.
async function getClassById(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "ID kelas tidak valid",
    });
  }

  const classroom = await classService.getClassById(Number(req.params.id));

  if (!classroom) {
    return res.status(404).json({
      success: false,
      message: "Data kelas tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Berhasil mendapatkan detail kelas",
    data: classroom,
  });
}

// POST tambah kelas.
async function createClass(req, res) {
  const validationError = validateClassData(req.body);

  if (validationError) {
    return res.status(400).json({
      success: false,
      message: validationError,
    });
  }

  const classroom = await classService.createClass({
    name: req.body.name,
    teacherId: Number(req.body.teacherId),
  });

  return res.status(201).json({
    success: true,
    message: "Data kelas berhasil ditambahkan",
    data: classroom,
  });
}

// PUT edit kelas.
async function updateClass(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "ID kelas tidak valid",
    });
  }

  const validationError = validateClassData(req.body);

  if (validationError) {
    return res.status(400).json({
      success: false,
      message: validationError,
    });
  }

  const classroom = await classService.updateClass(Number(req.params.id), {
    name: req.body.name,
    teacherId: Number(req.body.teacherId),
  });

  if (!classroom) {
    return res.status(404).json({
      success: false,
      message: "Data kelas tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Data kelas berhasil diperbarui",
    data: classroom,
  });
}

// DELETE kelas.
async function deleteClass(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "ID kelas tidak valid",
    });
  }

  const classroom = await classService.deleteClass(Number(req.params.id));

  if (!classroom) {
    return res.status(404).json({
      success: false,
      message: "Data kelas tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Data kelas berhasil dihapus",
  });
}

export default {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
};
