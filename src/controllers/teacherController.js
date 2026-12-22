import teacherService from "../services/teacherService.js";
import deleteUploadedFile from "../utils/deleteUploadedFile.js";
import formatTeacher from "../utils/formatTeacher.js";

function isValidId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

function validateTeacherData(body) {
  const { fullName, nip, phone } = body;

  if (
    typeof fullName !== "string" ||
    typeof nip !== "string" ||
    typeof phone !== "string"
  ) {
    return "Nama lengkap, NIP, dan nomor HP wajib diisi";
  }

  if (!fullName.trim() || !nip.trim() || !phone.trim()) {
    return "Nama lengkap, NIP, dan nomor HP wajib diisi";
  }

  if (fullName.trim().length > 150) {
    return "Nama lengkap maksimal 150 karakter";
  }

  if (nip.trim().length > 30) {
    return "NIP maksimal 30 karakter";
  }

  if (phone.trim().length > 30) {
    return "Nomor HP maksimal 30 karakter";
  }

  return null;
}

async function getAllTeachers(req, res) {
  const search = (req.query.search || "").trim();

  if (search && search.length < 2) {
    return res.status(400).json({
      success: false,
      message: "Pencarian minimal 2 karakter",
    });
  }

  const teachers = await teacherService.getAllTeachers({
    search,
  });

  return res.status(200).json({
    success: true,
    message: "Berhasil mendapatkan data guru",
    data: teachers.map(formatTeacher),
  });
}

async function getTeacherById(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "ID guru tidak valid",
    });
  }

  const teacher = await teacherService.getTeacherById(Number(req.params.id));

  if (!teacher) {
    return res.status(404).json({
      success: false,
      message: "Data guru tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Berhasil mendapatkan data guru",
    data: formatTeacher(teacher),
  });
}

async function createTeacher(req, res) {
  const validationError = validateTeacherData(req.body);

  if (validationError || !req.file) {
    if (req.file) {
      await deleteUploadedFile(`teacher-profile/${req.file.filename}`).catch(
        console.error,
      );
    }

    return res.status(400).json({
      success: false,
      message: validationError || "Foto guru wajib diunggah",
    });
  }

  const photoPath = `teacher-profile/${req.file.filename}`;

  const teacher = await teacherService.createTeacher(req.body, photoPath);

  return res.status(201).json({
    success: true,
    message: "Data guru berhasil ditambahkan",
    data: formatTeacher(teacher),
  });
}

async function updateTeacher(req, res) {
  if (!isValidId(req.params.id)) {
    if (req.file) {
      await deleteUploadedFile(`teacher-profile/${req.file.filename}`).catch(
        console.error,
      );
    }

    return res.status(400).json({
      success: false,
      message: "ID guru tidak valid",
    });
  }

  const validationError = validateTeacherData(req.body);

  if (validationError) {
    if (req.file) {
      await deleteUploadedFile(`teacher-profile/${req.file.filename}`).catch(
        console.error,
      );
    }

    return res.status(400).json({
      success: false,
      message: validationError,
    });
  }

  const newPhotoPath = req.file ? `teacher-profile/${req.file.filename}` : null;

  const teacher = await teacherService.updateTeacher(
    Number(req.params.id),
    req.body,
    newPhotoPath,
  );

  if (!teacher) {
    if (newPhotoPath) {
      await deleteUploadedFile(newPhotoPath).catch(console.error);
    }

    return res.status(404).json({
      success: false,
      message: "Data guru tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Data guru berhasil diperbarui",
    data: formatTeacher(teacher),
  });
}

async function deleteTeacher(req, res) {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: "ID guru tidak valid",
    });
  }

  const teacher = await teacherService.deleteTeacher(Number(req.params.id));

  if (!teacher) {
    return res.status(404).json({
      success: false,
      message: "Data guru tidak ditemukan",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Data guru berhasil dihapus",
  });
}

async function getTeacherOptions(req, res) {
  const classId = req.query.classId;

  if (
    classId !== undefined &&
    (!/^\d+$/.test(classId) || Number(classId) <= 0)
  ) {
    return res.status(400).json({
      success: false,
      message: "ID kelas tidak valid",
    });
  }

  const teachers = await teacherService.getTeacherOptions({
    classId: classId ? Number(classId) : null,
  });

  return res.status(200).json({
    success: true,
    message: "Berhasil mendapatkan daftar pilihan guru",
    data: teachers,
  });
}

export default {
  getAllTeachers,
  getTeacherById,
  createTeacher,
  updateTeacher,
  deleteTeacher,
  getTeacherOptions,
};
