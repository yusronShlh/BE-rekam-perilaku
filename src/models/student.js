import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Student = sequelize.define(
  "Student",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },

    photoPath: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "photo_path",
    },

    nisn: {
      type: DataTypes.STRING(10),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        len: [10, 10],
      },
    },

    fullName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "full_name",
      validate: {
        notEmpty: true,
      },
    },

    classroomId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "classroom_id",
    },

    address: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    guardianName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "guardian_name",
      validate: {
        notEmpty: true,
      },
    },

    guardianPhone: {
      type: DataTypes.STRING(30),
      allowNull: false,
      field: "guardian_phone",
      validate: {
        notEmpty: true,
      },
    },
  },
  {
    tableName: "students",
    timestamps: true,
    underscored: true,
  },
);

export default Student;
