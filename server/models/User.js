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
      required: true,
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
      roomNumber: String,
      hostelWing: {
        type: String,
      enum: ["MENS", "LADIES"],
    required: function () {
      return this.role === "STUDENT" && this.studentType === "HOSTELLER";
    }
  }
},

hostelWing: {
  type: String,
  enum: ["MENS", "LADIES"],
  required: function () {
    return ["HOSTEL_ADMIN", "HOSTEL_STAFF"].includes(this.role);
  }
},
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);