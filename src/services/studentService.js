import { Op } from "sequelize";
import db from "../models/index.js";

import deleteUploadedFile from "../utils/deleteUploadedFile.js";

const { Student, Classroom } = db;

// Mengambil daftar siswa berdasarkan kelas.
async function getStudentsByClass(classId) {
  const classroom = await Classroom.findByPk(classId, {
    attributes: ["id", "name"],
  });

  if (!classroom) {
    const error = new Error("Data kelas tidak ditemukan");
    error.status = 404;
    throw error;
  }

  const { count, rows } = await Student.findAndCountAll({
    where: {
      classroomId: classId,
    },
    include: [
      {
        model: Classroom,
        as: "classroom",
        attributes: ["id", "name"],
      },
    ],
    order: [["fullName", "ASC"]],
  });

  return {
    classroom,
    total: count,
    data: rows,
  };
}

// Mengambil detail siswa berdasarkan ID.
async function getStudentById(id) {
  return Student.findByPk(id, {
    include: [
      {
        model: Classroom,
        as: "classroom",
        attributes: ["id", "name"],
      },
    ],
  });
}

// Menambahkan siswa.
async function createStudent(data, photoPath) {
  try {
    const classroom = await Classroom.findByPk(data.classroomId);

    if (!classroom) {
      const error = new Error("Data kelas tidak ditemukan");
      error.status = 404;
      throw error;
    }

    return await Student.create({
      photoPath,
      nisn: data.nisn.trim(),
      fullName: data.fullName.trim(),
      classroomId: data.classroomId,
      address: data.address.trim(),
      guardianName: data.guardianName.trim(),
      guardianPhone: data.guardianPhone.trim(),
    });
  } catch (error) {
    await deleteUploadedFile(photoPath);
    throw error;
  }
}

// Mengedit siswa.
async function updateStudent(id, data, newPhotoPath = null) {
  const student = await Student.findByPk(id);

  if (!student) {
    if (newPhotoPath) {
      await deleteUploadedFile(newPhotoPath);
    }

    return null;
  }

  const classroom = await Classroom.findByPk(data.classroomId);

  if (!classroom) {
    if (newPhotoPath) {
      await deleteUploadedFile(newPhotoPath);
    }

    const error = new Error("Data kelas tidak ditemukan");
    error.status = 404;
    throw error;
  }

  const oldPhotoPath = student.photoPath;

  try {
    student.nisn = data.nisn.trim();
    student.fullName = data.fullName.trim();
    student.classroomId = data.classroomId;
    student.address = data.address.trim();
    student.guardianName = data.guardianName.trim();
    student.guardianPhone = data.guardianPhone.trim();

    if (newPhotoPath) {
      student.photoPath = newPhotoPath;
    }

    await student.save();

    // Foto lama dihapus setelah perubahan berhasil disimpan.
    if (newPhotoPath) {
      await deleteUploadedFile(oldPhotoPath);
    }

    return student;
  } catch (error) {
    // Jika penyimpanan gagal, hapus foto baru.
    if (newPhotoPath) {
      await deleteUploadedFile(newPhotoPath);
    }

    throw error;
  }
}

// Menghapus siswa.
async function deleteStudent(id) {
  const student = await Student.findByPk(id);

  if (!student) {
    return null;
  }

  const photoPath = student.photoPath;

  await student.destroy();

  await deleteUploadedFile(photoPath);

  return student;
}

export default {
  getStudentsByClass,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
