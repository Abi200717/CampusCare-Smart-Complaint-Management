const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");

// PATCH /api/complaints/:id/confirm-resolution
const confirmResolution = async (req, res) => {
  try {
    const { id } = req.params;
    const { action, remarks, feedback, rating } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid complaint ID." });
    }

    if (!["CONFIRM", "REOPEN"].includes(action)) {
      return res
        .status(400)
        .json({ message: "Action must be CONFIRM or REOPEN." });
    }

    if (action === "REOPEN" && (!remarks || !remarks.trim())) {
      return res.status(400).json({
        message: "Please explain why the complaint is not resolved."
      });
    }

    if (
      feedback !== undefined &&
      (typeof feedback !== "string" || feedback.length > 1000)
    ) {
      return res.status(400).json({
        message: "Feedback must be a text value of at most 1000 characters."
      });
    }

    let numericRating;
    if (rating !== undefined && rating !== null && rating !== "") {
      numericRating = Number(rating);
      if (
        !Number.isInteger(numericRating) ||
        numericRating < 1 ||
        numericRating > 5
      ) {
        return res.status(400).json({
          message: "Rating must be a whole number between 1 and 5."
        });
      }
    }

    const existingComplaint = await Complaint.findOne({
      _id: id,
      studentId: req.user._id
    });

    if (!existingComplaint) {
      return res.status(404).json({ message: "Complaint not found." });
    }

    if (existingComplaint.status !== "AWAITING_CONFIRMATION") {
      return res.status(400).json({
        message: "Only complaints awaiting student confirmation can be updated."
      });
    }

    const isConfirmed = action === "CONFIRM";
    const newStatus = isConfirmed ? "RESOLVED" : "REOPENED";

    const historyEntry = {
      status: newStatus,
      changedAt: new Date(),
      changedBy: req.user._id,
      actorRole: "STUDENT",
      remarks: isConfirmed
        ? remarks?.trim() || "Student confirmed that the issue is resolved."
        : remarks.trim()
    };

    if (isConfirmed) {
      if (feedback?.trim()) {
        historyEntry.feedback = feedback.trim();
      }
      if (numericRating !== undefined) {
        historyEntry.rating = numericRating;
      }
    }

    const updateFields = { status: newStatus };

    if (isConfirmed) {
      updateFields.resolutionFeedback = feedback?.trim() || "";
      updateFields.resolutionRating = numericRating ?? null;
      updateFields.resolutionConfirmedAt = new Date();
    } else {
      updateFields.resolutionFeedback = "";
      updateFields.resolutionRating = null;
      updateFields.resolutionConfirmedAt = null;
    }

    const updatedComplaint = await Complaint.findOneAndUpdate(
      {
        _id: id,
        studentId: req.user._id,
        status: "AWAITING_CONFIRMATION"
      },
      {
        $set: updateFields,
        $push: { statusHistory: historyEntry }
      },
      { new: true, runValidators: true }
    );

    if (!updatedComplaint) {
      return res.status(409).json({
        message: "The complaint status has changed. Please refresh and try again."
      });
    }

    const populatedComplaint = await Complaint.findById(updatedComplaint._id)
      .populate("studentId", "name registerNumber")
      .populate("assignedTo", "name email role")
      .populate("statusHistory.changedBy", "name role");

    return res.status(200).json({
      message: isConfirmed
        ? "Complaint successfully marked as resolved."
        : "Complaint reopened successfully.",
      complaint: populatedComplaint
    });
  } catch (error) {
    console.error("Student resolution confirmation error:", error);
    return res.status(500).json({
      message: "Unable to update complaint resolution."
    });
  }
};

module.exports = { confirmResolution };