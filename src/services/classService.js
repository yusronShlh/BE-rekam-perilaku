import { Op } from "sequelize";
import db from "../models/index.js";

const { Classroom, Teacher, Student } = db;

// Mendapatkan seluruh kelas beserta jumlah siswanya.
async function getAllClasses() {
  const classes = await Classroom.findAll({
    attributes: ["id", "name", "teacherId", "createdAt", "updatedAt"],
    include: [
      {
        model: Teacher,
        as: "homeroomTeacher",
        attributes: ["id", "fullName", "phone"],
        required: true,
      },
    ],
    order: [["name", "ASC"]],
  });

  // Menghitung jumlah siswa berdasarkan kelas.
  const studentCounts = await Student.findAll({
    attributes: [
      "classroomId",
      [db.sequelize.fn("COUNT", db.sequelize.col("id")), "count"],
    ],
    group: ["classroomId"],
    raw: true,
  });

  // Membuat pemetaan ID kelas dan jumlah siswanya.
  const countMap = {};

  studentCounts.forEach((item) => {
    countMap[item.classroomId] = Number(item.count);
  });

  // Menambahkan studentCount ke setiap kelas.
  const data = classes.map((classroom) => ({
    ...classroom.toJSON(),
    studentCount: countMap[classroom.id] || 0,
  }));

  return {
    total: data.length,
    data,
  };
}

// Mendapatkan detail kelas berdasarkan ID.
async function getClassById(id) {
  const classroom = await Classroom.findByPk(id, {
    attributes: ["id", "name", "teacherId", "createdAt", "updatedAt"],
    include: [
      {
        model: Teacher,
        as: "homeroomTeacher",
        attributes: ["id", "fullName", "phone"],
        required: true,
      },
    ],
  });

  if (!classroom) {
    return null;
  }

  const studentCount = await Student.count({
    where: {
      classroomId: id,
    },
  });

  return {
    ...classroom.toJSON(),
    studentCount,
  };
}

// Menambahkan kelas.
async function createClass(data) {
  const teacher = await Teacher.findByPk(data.teacherId);

  if (!teacher) {
    const error = new Error("Data guru tidak ditemukan");
    error.status = 404;
    throw error;
  }

  // Pastikan guru belum menjadi wali kelas.
  const existingAssignment = await Classroom.findOne({
    where: {
      teacherId: data.teacherId,
    },
  });

  if (existingAssignment) {
    const error = new Error("Guru tersebut sudah menjadi wali kelas");
    error.status = 409;
    throw error;
  }

  return Classroom.create({
    name: data.name.trim(),
    teacherId: data.teacherId,
  });
}

// Mengedit kelas.
async function updateClass(id, data) {
  const classroom = await Classroom.findByPk(id);

  if (!classroom) {
    return null;
  }

  const teacher = await Teacher.findByPk(data.teacherId);

  if (!teacher) {
    const error = new Error("Data guru tidak ditemukan");
    error.status = 404;
    throw error;
  }

  // Periksa apakah guru sudah digunakan kelas lain.
  const existingAssignment = await Classroom.findOne({
    where: {
      teacherId: data.teacherId,
      id: {
        [Op.ne]: id,
      },
    },
  });

  if (existingAssignment) {
    const error = new Error(
      "Guru tersebut sudah menjadi wali kelas di kelas lain",
    );
    error.status = 409;
    throw error;
  }

  classroom.name = data.name.trim();
  classroom.teacherId = data.teacherId;

  await classroom.save();

  return classroom;
}

// Menghapus kelas.
async function deleteClass(id) {
  const classroom = await Classroom.findByPk(id);

  if (!classroom) {
    return null;
  }

  await classroom.destroy();

  return classroom;
}

export default {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
};
