import studentService from "../services/studentService.js";
import formatStudent from "../utils/formatStudent.js";
import deleteUploadedFile from "../utils/deleteUploadedFile.js";

function isValidId(id) {
  return Number.isInteger(Number(id)) && Number(id) > 0;
}

function validateStudentData(body, isUpdate = false) {
  const errors = [];

  const { nisn, fullName, classroomId, address, guardianName, guardianPhone } =
    body;

  if (!nisn || !/^\d{10}$/.test(nisn.trim())) {
    errors.push("NISN wajib diisi dengan tepat 10 digit angka");
  }

  if (!fullName || !fullName.trim()) {
    errors.push("Nama lengkap wajib diisi");
  }

  if (
    !classroomId ||
    !Number.isInteger(Number(classroomId)) ||
    Number(classroomId) <= 0
  ) {
    errors.push("Kelas wajib dipilih");
  }

  if (!address || !address.trim()) {
    errors.push("Alamat wajib diisi");
  }

  if (!guardianName || !guardianName.trim()) {
    errors.push("Nama wali wajib diisi");
  }

  if (!guardianPhone || !guardianPhone.trim()) {
    errors.push("Nomor telepon wali wajib diisi");
  }

  return errors;
}

// GET /api/students/class/:classId
async function getStudentsByClass(req, res, next) {
  try {
    if (!isValidId(req.params.classId)) {
      return res.status(400).json({
        message: "ID kelas tidak valid",
      });
    }

    const result = await studentService.getStudentsByClass(
      Number(req.params.classId),
    );

    return res.status(200).json({
      message: "Data siswa berhasil diambil",
      classroom: result.classroom,
      total: result.total,
      data: result.data.map(formatStudent),
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/students/:id
async function getStudentById(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID siswa tidak valid",
      });
    }

    const student = await studentService.getStudentById(Number(req.params.id));

    if (!student) {
      return res.status(404).json({
        message: "Data siswa tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Detail siswa berhasil diambil",
      data: formatStudent(student),
    });
  } catch (error) {
    next(error);
  }
}

// POST /api/students
async function createStudent(req, res, next) {
  try {
    const errors = validateStudentData(req.body);

    if (!req.file) {
      errors.push("Foto siswa wajib diunggah");
    }

    if (errors.length > 0) {
      if (req.file) {
        await deleteUploadedFile(`student-profile/${req.file.filename}`);
      }

      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const photoPath = `student-profile/${req.file.filename}`;

    const student = await studentService.createStudent(
      {
        ...req.body,
        classroomId: Number(req.body.classroomId),
      },
      photoPath,
    );

    const result = await studentService.getStudentById(student.id);

    return res.status(201).json({
      message: "Siswa berhasil ditambahkan",
      data: formatStudent(result),
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/students/:id
async function updateStudent(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      if (req.file) {
        await deleteUploadedFile(`student-profile/${req.file.filename}`);
      }

      return res.status(400).json({
        message: "ID siswa tidak valid",
      });
    }

    const errors = validateStudentData(req.body, true);

    if (errors.length > 0) {
      if (req.file) {
        await deleteUploadedFile(`student-profile/${req.file.filename}`);
      }

      return res.status(400).json({
        message: "Validasi gagal",
        errors,
      });
    }

    const newPhotoPath = req.file
      ? `student-profile/${req.file.filename}`
      : null;

    const student = await studentService.updateStudent(
      Number(req.params.id),
      {
        ...req.body,
        classroomId: Number(req.body.classroomId),
      },
      newPhotoPath,
    );

    if (!student) {
      return res.status(404).json({
        message: "Data siswa tidak ditemukan",
      });
    }

    const result = await studentService.getStudentById(student.id);

    return res.status(200).json({
      message: "Data siswa berhasil diperbarui",
      data: formatStudent(result),
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/students/:id
async function deleteStudent(req, res, next) {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "ID siswa tidak valid",
      });
    }

    const student = await studentService.deleteStudent(Number(req.params.id));

    if (!student) {
      return res.status(404).json({
        message: "Data siswa tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Siswa berhasil dihapus",
    });
  } catch (error) {
    next(error);
  }
}

export default {
  getStudentsByClass,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
