import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Teacher = sequelize.define(
  "Teacher",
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

    fullName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "full_name",
      validate: {
        notEmpty: true,
      },
    },

    nip: {
      type: DataTypes.STRING(30),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },

    phone: {
      type: DataTypes.STRING(30),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
  },
  {
    tableName: "teachers",
    timestamps: true,
    underscored: true,
  },
);

export default Teacher;