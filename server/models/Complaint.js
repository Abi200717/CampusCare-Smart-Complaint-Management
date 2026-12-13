const mongoose = require("mongoose");
const Counter = require("./Counter");

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      required: true
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    domain: {
      type: String,
      enum: ["CAMPUS", "HOSTEL"],
      required: true
    },
    hostelWing: {
      type: String,
      enum: ["MENS", "LADIES"],
      required: function () {
        return this.domain === "HOSTEL";
      }
    },
    category: {
      type: String,
      enum: [
        "ELECTRICAL",
        "PLUMBING",
        "CLEANLINESS",
        "FURNITURE",
        "INTERNET",
        "WATER_SUPPLY",
        "LIGHTING",
        "CLASSROOM",
        "RESTROOM",
        "HOSTEL_MAINTENANCE",
        "OTHER"
      ],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM"
    },
    location: {
      building: String,
      area: String,
      roomNumber: String,
      hostelName: String,
      hostelBlock: String
    },
    beforeImages: [
   {
     url: {
       type: String,
       required: true
     },
     originalName: String,
     uploadedAt: {
       type: Date,
       default: Date.now
     },
     uploadedBy: {
       type: mongoose.Schema.Types.ObjectId,
       ref: "User"
     }
   }
 ],
 afterImages: [
   {
     url: {
       type: String,
       required: true
     },
     originalName: String,
     uploadedAt: {
       type: Date,
       default: Date.now
     },
     uploadedBy: {
       type: mongoose.Schema.Types.ObjectId,
       ref: "User"
     }
   }
 ],
    status: {
      type: String,
      enum: [
        "SUBMITTED",
        "ASSIGNED",
        "IN_PROGRESS",
        "AWAITING_CONFIRMATION",
        "RESOLVED",
        "REOPENED"
      ],
      default: "SUBMITTED",
      index: true
    },
    resolutionFeedback: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: ""
    },
    resolutionRating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    },
    resolutionConfirmedAt: {
      type: Date,
      default: null
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    assignedAt: {
      type: Date,
      default: null
    },
    statusHistory: [
      {
        status: {
          type: String,
          required: true
        },
        changedAt: {
          type: Date,
          default: Date.now
        },
        remarks: {
          type: String,
          trim: true
        },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          default: null
        },
        actorRole: {
          type: String,
          enum: [
            "STUDENT",
            "CAMPUS_ADMIN",
            "HOSTEL_ADMIN",
            "CAMPUS_STAFF",
            "HOSTEL_STAFF",
            "SUPER_ADMIN"
          ]
        },
        feedback: {
          type: String,
          trim: true,
          maxlength: 1000
        },
        rating: {
          type: Number,
          min: 1,
          max: 5
        }
      }
    ],
  },
  { timestamps: true }
);

// Generate a unique yearly complaint ID
complaintSchema.statics.generateComplaintId = async function () {
  const year = new Date().getFullYear();

  const counter = await Counter.findByIdAndUpdate(
    String(year),
    {
      $inc: { sequence: 1 }
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    }
  );

  return `CMP-${year}-${String(counter.sequence).padStart(4, "0")}`;
};

module.exports = mongoose.model("Complaint", complaintSchema);