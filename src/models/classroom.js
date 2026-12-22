
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Classroom = sequelize.define(
  "Classroom",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },

    teacherId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
      field: "teacher_id",
    },
  },
  {
    tableName: "classes",
    timestamps: true,
    underscored: true,
  },
);

export default Classroom;
