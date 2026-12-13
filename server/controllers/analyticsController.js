const Complaint = require("../models/Complaint");
const User = require("../models/User");

// ---------------------------------------------
// 1. Build role-based complaint access filter
// ---------------------------------------------
const buildAnalyticsScope = (user) => {
  if (user.role === "SUPER_ADMIN") {
    return {};
  }

  if (user.role === "CAMPUS_ADMIN") {
    return { domain: "CAMPUS" };
  }

  if (user.role === "HOSTEL_ADMIN") {
    const hostelWing = user.hostelWing || user.hostelDetails?.hostelWing;
    if (!["MENS", "LADIES"].includes(hostelWing)) {
      throw new Error("Hostel Admin wing is not configured.");
    }
    return { domain: "HOSTEL", hostelWing };
  }

  throw new Error("Unauthorized analytics access.");
};

// ---------------------------------------------
// 2. Apply optional date filters
// ---------------------------------------------
const buildDateFilter = (query) => {
  const filter = {};

  if (query.startDate || query.endDate) {
    filter.createdAt = {};

    if (query.startDate) {
      const start = new Date(query.startDate);
      if (Number.isNaN(start.getTime())) {
        throw new Error("Invalid start date.");
      }
      start.setHours(0, 0, 0, 0);
      filter.createdAt.$gte = start;
    }

    if (query.endDate) {
      const end = new Date(query.endDate);
      if (Number.isNaN(end.getTime())) {
        throw new Error("Invalid end date.");
      }
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  if (
    filter.createdAt?.$gte &&
    filter.createdAt?.$lte &&
    filter.createdAt.$gte > filter.createdAt.$lte
  ) {
    throw new Error("Start date cannot be after end date.");
  }

  return filter;
};

// ---------------------------------------------
// 3. Analytics dashboard
// GET /api/analytics/dashboard
// ---------------------------------------------
const getAnalyticsDashboard = async (req, res) => {
  try {
    const scope = buildAnalyticsScope(req.user);
    const dateFilter = buildDateFilter(req.query);
    const filter = { ...scope, ...dateFilter };

    const [
      totalComplaints,
      resolvedComplaints,
      statusBreakdown,
      categoryBreakdown,
      domainBreakdown,
      wingBreakdown,
      overallRating,
      averageResolutionTime,
      staffStats
    ] = await Promise.all([
      Complaint.countDocuments(filter),
      Complaint.countDocuments({ ...filter, status: "RESOLVED" }),
      Complaint.aggregate([
        { $match: filter },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]),
      Complaint.aggregate([
        { $match: filter },
        {
          $group: {
            _id: "$category",
            count: { $sum: 1 }
          }
        },
        { $sort: { count: -1 } }
      ]),
      Complaint.aggregate([
        { $match: filter },
        {
          $group: {
            _id: "$domain",
            count: { $sum: 1 }
          }
        }
      ]),
      Complaint.aggregate([
        { $match: filter },
        {
          $group: {
            _id: {
              $cond: [
                { $eq: ["$domain", "HOSTEL"] },
                "$hostelWing",
                "NOT_APPLICABLE"
              ]
            },
            count: { $sum: 1 }
          }
        }
      ]),
      Complaint.aggregate([
        {
          $match: {
            ...filter,
            status: "RESOLVED",
            resolutionRating: { $ne: null }
          }
        },
        {
          $group: {
            _id: null,
            average: { $avg: "$resolutionRating" },
            totalRatings: { $sum: 1 }
          }
        }
      ]),
      Complaint.aggregate([
        {
          $match: {
            ...filter,
            status: "RESOLVED",
            resolutionConfirmedAt: { $ne: null }
          }
        },
        {
          $group: {
            _id: null,
            averageHours: {
              $avg: {
                $divide: [
                  { $subtract: ["$resolutionConfirmedAt", "$createdAt"] },
                  3600000
                ]
              }
            }
          }
        }
      ]),
      Complaint.aggregate([
        {
          $match: {
            ...filter,
            assignedTo: { $ne: null }
          }
        },
        {
          $group: {
            _id: "$assignedTo",
            assignedCount: { $sum: 1 },
            resolvedCount: {
              $sum: {
                $cond: [{ $eq: ["$status", "RESOLVED"] }, 1, 0]
              }
            },
            averageRating: {
              $avg: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$status", "RESOLVED"] },
                      { $ne: ["$resolutionRating", null] }
                    ]
                  },
                  "$resolutionRating",
                  null
                ]
              }
            },
            averageResolutionHours: {
              $avg: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$status", "RESOLVED"] },
                      { $ne: ["$resolutionConfirmedAt", null] }
                    ]
                  },
                  {
                    $divide: [
                      { $subtract: ["$resolutionConfirmedAt", "$createdAt"] },
                      3600000
                    ]
                  },
                  null
                ]
              }
            }
          }
        },
        { $sort: { resolvedCount: -1 } }
      ])
    ]);

    const staffIds = staffStats.map((item) => item._id);
    const staffUsers = await User.find({
      _id: { $in: staffIds }
    }).select("name email role hostelWing");

    const staffMap = new Map(
      staffUsers.map((staff) => [staff._id.toString(), staff])
    );

    const staffPerformance = staffStats.map((item) => {
      const staff = staffMap.get(item._id.toString());

      return {
        staffId: item._id,
        name: staff?.name || "Unknown Staff",
        email: staff?.email || "",
        role: staff?.role || "",
        hostelWing: staff?.hostelWing || "",
        assignedCount: item.assignedCount,
        resolvedCount: item.resolvedCount,
        resolutionRate: item.assignedCount
          ? Number(((item.resolvedCount / item.assignedCount) * 100).toFixed(2))
          : 0,
        averageRating:
          item.averageRating == null
            ? null
            : Number(item.averageRating.toFixed(2)),
        averageResolutionHours:
          item.averageResolutionHours == null
            ? null
            : Number(item.averageResolutionHours.toFixed(2))
      };
    });

    const pendingComplaints = totalComplaints - resolvedComplaints;
    const resolutionRate = totalComplaints
      ? Number(((resolvedComplaints / totalComplaints) * 100).toFixed(2))
      : 0;

    return res.status(200).json({
      summary: {
        totalComplaints,
        resolvedComplaints,
        pendingComplaints,
        resolutionRate,
        averageRating:
          overallRating[0]?.average == null
            ? null
            : Number(overallRating[0].average.toFixed(2)),
        totalRatings: overallRating[0]?.totalRatings || 0,
        averageResolutionHours:
          averageResolutionTime[0]?.averageHours == null
            ? null
            : Number(averageResolutionTime[0].averageHours.toFixed(2))
      },
      breakdowns: {
        status: statusBreakdown,
        category: categoryBreakdown,
        domain: domainBreakdown,
        hostelWing: wingBreakdown
      },
      staffPerformance
    });
  } catch (error) {
    console.error("Analytics dashboard error:", error);
    return res.status(400).json({
      message: error.message || "Unable to load analytics."
    });
  }
};

// ---------------------------------------------
// 4. CSV safety helper
// ---------------------------------------------
const csvEscape = (value) => {
  let text = value == null ? "" : String(value);
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = "'" + text;
  }
  return `"${text.replace(/"/g, '""')}"`;
};

// ---------------------------------------------
// 5. Export complaint report
// GET /api/analytics/reports.csv
// ---------------------------------------------
const exportComplaintReport = async (req, res) => {
  try {
    const scope = buildAnalyticsScope(req.user);
    const dateFilter = buildDateFilter(req.query);
    const filter = { ...scope, ...dateFilter };

    const complaints = await Complaint.find(filter)
      .populate("assignedTo", "name role")
      .sort({ createdAt: -1 })
      .lean();

    const headers = [
      "Complaint ID",
      "Domain",
      "Hostel Wing",
      "Category",
      "Priority",
      "Status",
      "Assigned Staff",
      "Student Rating",
      "Created At",
      "Resolution Confirmed At"
    ];

    const rows = complaints.map((complaint) => [
      complaint.complaintId || complaint._id,
      complaint.domain,
      complaint.hostelWing || "",
      complaint.category,
      complaint.priority,
      complaint.status,
      complaint.assignedTo?.name || "Not Assigned",
      complaint.resolutionRating ?? "",
      complaint.createdAt ? new Date(complaint.createdAt).toISOString() : "",
      complaint.resolutionConfirmedAt
        ? new Date(complaint.resolutionConfirmedAt).toISOString()
        : ""
    ]);

    const csv = [
      headers.map(csvEscape).join(","),
      ...rows.map((row) => row.map(csvEscape).join(","))
    ].join("\r\n");

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="campuscare-complaint-report.csv"'
    );

    return res.status(200).send("\uFEFF" + csv);
  } catch (error) {
    console.error("CSV report error:", error);
    return res.status(400).json({
      message: error.message || "Unable to export report."
    });
  }
};

module.exports = {
  getAnalyticsDashboard,
  exportComplaintReport
};