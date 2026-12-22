import { Op } from "sequelize";
import db from "../models/index.js";
import deleteUploadedFile from "../utils/deleteUploadedFile.js";

const { Teacher, Classroom } = db;

async function getAllTeachers({ search }) {
  const where = {};

  if (search) {
    where.fullName = {
      [Op.like]: `%${search}%`,
    };
  }

  const teachers = await Teacher.findAll({
    where,
    attributes: [
      "id",
      "photoPath",
      "fullName",
      "nip",
      "phone",
      "createdAt",
      "updatedAt",
    ],
    order: [["fullName", "ASC"]],
  });

  return teachers;
}

async function getTeacherById(id) {
  return Teacher.findByPk(id);
}

async function createTeacher(data, photoPath) {
  try {
    return await Teacher.create({
      photoPath,
      fullName: data.fullName.trim(),
      nip: data.nip.trim(),
      phone: data.phone.trim(),
    });
  } catch (error) {
    if (photoPath) {
      await deleteUploadedFile(photoPath).catch(console.error);
    }

    throw error;
  }
}

async function updateTeacher(id, data, newPhotoPath) {
  const teacher = await Teacher.findByPk(id);

  if (!teacher) {
    return null;
  }

  const oldPhotoPath = teacher.photoPath;

  teacher.fullName = data.fullName.trim();
  teacher.nip = data.nip.trim();
  teacher.phone = data.phone.trim();

  if (newPhotoPath) {
    teacher.photoPath = newPhotoPath;
  }

  try {
    await teacher.save();
  } catch (error) {
    if (newPhotoPath) {
      await deleteUploadedFile(newPhotoPath).catch(console.error);
    }

    throw error;
  }

  if (newPhotoPath && oldPhotoPath) {
    await deleteUploadedFile(oldPhotoPath).catch((error) => {
      console.error("Failed to delete old teacher photo:", error);
    });
  }

  return teacher;
}

async function deleteTeacher(id) {
  const teacher = await Teacher.findByPk(id);

  if (!teacher) {
    return null;
  }

  const oldPhotoPath = teacher.photoPath;

  await teacher.destroy();

  if (oldPhotoPath) {
    await deleteUploadedFile(oldPhotoPath).catch((error) => {
      console.error("Failed to delete teacher photo:", error);
    });
  }

  return teacher;
}

async function getTeacherOptions({ classId }) {
  const where = {};

  // Cari guru yang sudah menjadi wali kelas
  // di kelas selain kelas yang sedang diedit.
  const assignedClasses = await Classroom.findAll({
    where: classId
      ? {
          id: {
            [Op.ne]: classId,
          },
        }
      : {},
    attributes: ["teacherId"],
    raw: true,
  });

  const assignedTeacherIds = assignedClasses.map((item) => item.teacherId);

  if (assignedTeacherIds.length > 0) {
    where.id = {
      [Op.notIn]: assignedTeacherIds,
    };
  }

  return Teacher.findAll({
    where,
    attributes: ["id", "fullName", "phone"],
    order: [["fullName", "ASC"]],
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
