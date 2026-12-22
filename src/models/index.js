import sequelize from "../config/db.js";
import User from "./user.js";
import Teacher from "./teacher.js";
import Classroom from "./classroom.js";
import Student from "./student.js";
import ViolationCategory from "./violationCategory.js";
import ViolationType from "./violationType.js";
import Violation from "./violation.js";

// Relasi guru dan kelas.
Teacher.hasOne(Classroom, {
  foreignKey: "teacherId",
  as: "homeroomClass",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Classroom.belongsTo(Teacher, {
  foreignKey: "teacherId",
  as: "homeroomTeacher",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Relasi kelas dan siswa.
Classroom.hasMany(Student, {
  foreignKey: "classroomId",
  as: "students",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Student.belongsTo(Classroom, {
  foreignKey: "classroomId",
  as: "classroom",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Relasi kategori dan jenis pelanggaran.
ViolationCategory.hasMany(ViolationType, {
  foreignKey: "categoryId",
  as: "violationTypes",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

ViolationType.belongsTo(ViolationCategory, {
  foreignKey: "categoryId",
  as: "category",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Relasi kelas dan pelanggaran.
Classroom.hasMany(Violation, {
  foreignKey: "classroomId",
  as: "violations",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Violation.belongsTo(Classroom, {
  foreignKey: "classroomId",
  as: "classroom",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Relasi siswa dan pelanggaran.
Student.hasMany(Violation, {
  foreignKey: "studentId",
  as: "violations",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Violation.belongsTo(Student, {
  foreignKey: "studentId",
  as: "student",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Relasi jenis pelanggaran dan pelanggaran.
ViolationType.hasMany(Violation, {
  foreignKey: "violationTypeId",
  as: "violations",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Violation.belongsTo(ViolationType, {
  foreignKey: "violationTypeId",
  as: "violationType",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

// Relasi guru dan pelanggaran.
Teacher.hasMany(Violation, {
  foreignKey: "teacherId",
  as: "reportedViolations",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

Violation.belongsTo(Teacher, {
  foreignKey: "teacherId",
  as: "reportingTeacher",
  onDelete: "RESTRICT",
  onUpdate: "CASCADE",
});

const db = {
  sequelize,
  User,
  Teacher,
  Classroom,
  Student,
  ViolationCategory,
  ViolationType,
  Violation,
};

export default db;
