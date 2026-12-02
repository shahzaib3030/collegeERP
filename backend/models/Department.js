
const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema(
  {
    departmentId: {
      type: String,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    head: {
      type: String,
      required: true,
      trim: true,
    },

    students: {
      type: Number,
      default: 0,
      min: 0,
    },

    courses: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// Generate a department ID automatically when creating a department

departmentSchema.pre("validate", async function () {
  if (!this.isNew || this.departmentId) {
    return;
  }

  const Department = this.constructor;

  // Start from 100 and find the next unused DEP number
  let nextNumber = 101;
  let departmentIdExists = true;

  while (departmentIdExists) {
    const candidateId = `DEP${nextNumber}`;

    const existingDepartment = await Department.findOne({
      departmentId: candidateId,
    }).select("_id");

    if (!existingDepartment) {
      departmentIdExists = false;
    } else {
      nextNumber++;
    }
  }

  this.departmentId = `DEP${nextNumber}`;
});
module.exports = mongoose.model("Department", departmentSchema);