import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ViolationType = sequelize.define(
  "ViolationType",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: "name",
      validate: {
        notEmpty: true,
      },
    },

    categoryId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "category_id",
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },
  },
  {
    tableName: "violation_types",
    timestamps: true,
    underscored: true,
  },
);

export default ViolationType;
