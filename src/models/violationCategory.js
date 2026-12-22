import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ViolationCategory = sequelize.define(
  "ViolationCategory",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },

    status: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    weight: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    followUp: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: "follow_up",
      validate: {
        notEmpty: true,
      },
    },
  },
  {
    tableName: "violation_categories",
    timestamps: true,
    underscored: true,
  },
);

export default ViolationCategory;
