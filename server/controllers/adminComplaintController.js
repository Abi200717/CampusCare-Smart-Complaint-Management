const Complaint = require("../models/Complaint");

// GET /api/admin/complaints
// GET /api/admin/complaints?status=IN_PROGRESS
// GET /api/admin/complaints?domain=HOSTEL&hostelWing=MENS
const getAdminComplaints = async (req, res) => {
  try {
    const { role, hostelWing } = req.user;

    // Defines the maximum scope the logged-in admin can access
    const scopeQuery = {};

    // 1. CAMPUS ADMIN: Campus complaints only
    if (role === "CAMPUS_ADMIN") {
      scopeQuery.domain = "CAMPUS";
    }
    // 2. HOSTEL ADMIN: Their own hostel wing only
    else if (role === "HOSTEL_ADMIN") {
      if (!["MENS", "LADIES"].includes(hostelWing)) {
        return res.status(403).json({
          message: "Your account does not have a valid hostel wing."
        });
      }
      scopeQuery.domain = "HOSTEL";
      scopeQuery.hostelWing = hostelWing;
    }
    // 3. SUPER ADMIN: All complaints
    else if (role === "SUPER_ADMIN") {
      // No fixed domain or hostel wing restriction
    } else {
      return res.status(403).json({
        message: "You are not authorized to access admin complaints."
      });
    }

    // Build the listing query separately from the admin's security scope
    const filterQuery = { ...scopeQuery };

    // Optional filters
    const { domain, hostelWing: requestedWing, status } = req.query;

    // Only SUPER_ADMIN can choose domain and hostel wing filters
    if (role === "SUPER_ADMIN") {
      if (domain) {
        if (!["CAMPUS", "HOSTEL"].includes(domain)) {
          return res.status(400).json({
            message: "Invalid domain filter."
          });
        }
        filterQuery.domain = domain;
      }

      if (requestedWing) {
        if (!["MENS", "LADIES"].includes(requestedWing)) {
          return res.status(400).json({
            message: "Invalid hostel wing filter."
          });
        }
        filterQuery.hostelWing = requestedWing;
      }
    }

    // Status filter is available to all three admin roles
    if (status) {
      const allowedStatuses = [
        "SUBMITTED",
        "ASSIGNED",
        "IN_PROGRESS",
        "AWAITING_CONFIRMATION",
        "RESOLVED",
        "REOPENED"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter."
        });
      }

      filterQuery.status = status;
    }

    // Fetch complaints within the permitted scope and requested filters
    const complaints = await Complaint.find(filterQuery)
      .populate("studentId", "name registerNumber email")
      .populate("assignedTo", "name email role hostelWing")
      .populate("assignedBy", "name email")
      .sort({ createdAt: -1 });

    // Summary counts always reflect the admin's full permitted scope
    const countStatuses = async (query) => {
      const [total, submitted, inProgress, resolved] = await Promise.all([
        Complaint.countDocuments(query),
        Complaint.countDocuments({ ...query, status: "SUBMITTED" }),
        Complaint.countDocuments({ ...query, status: "IN_PROGRESS" }),
        Complaint.countDocuments({ ...query, status: "RESOLVED" })
      ]);

      return { total, submitted, inProgress, resolved };
    };

    const counts = await countStatuses(scopeQuery);
    const filteredCounts = await countStatuses(filterQuery);

    return res.status(200).json({
      message: "Admin complaints fetched successfully.",
      complaints,
      counts,
      filteredCounts
    });

    return res.status(200).json({
      message: "Admin complaints fetched successfully.",
      complaints,
      counts: {
        total,
        submitted,
        inProgress,
        resolved
      }
    });
  } catch (error) {
    console.error("Admin complaint fetch error:", error);
    return res.status(500).json({
      message: "Unable to fetch admin complaints."
    });
  }
};

module.exports = {
  getAdminComplaints
};