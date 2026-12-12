const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    registerNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: [
        "STUDENT",
        "CAMPUS_ADMIN",
        "HOSTEL_ADMIN",
        "CAMPUS_STAFF",
        "HOSTEL_STAFF",
        "SUPER_ADMIN"
      ],
      default: "STUDENT"
    },
    studentType: {
      type: String,
      enum: ["DAY_SCHOLAR", "HOSTELLER"]
    },
    department: {
      type: String
    },
    year: {
      type: Number
    },
    hostelDetails: {
      hostelName: String,
      block: String,
      roomNumber: String
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);