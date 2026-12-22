import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Violation = sequelize.define(
  "Violation",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },

    date: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    classroomId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "classroom_id",
    },

    studentId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "student_id",
    },

    violationTypeId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "violation_type_id",
    },

    teacherId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "teacher_id",
    },
  },
  {
    tableName: "violations",
    timestamps: true,
    underscored: true,
  },
);

export default Violation;
