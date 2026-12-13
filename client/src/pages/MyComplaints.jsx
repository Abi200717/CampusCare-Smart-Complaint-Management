import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ImageEvidence from "../components/ImageEvidence";
import DashboardLayout from "./dashboards/DashboardLayout";

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [decisions, setDecisions] = useState({});

  const loadComplaints = async () => {
    try {
      const response = await api.get("/complaints/my");
      setComplaints(response.data.complaints || []);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load your complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const updateDecision = (complaintId, field, value) => {
    setDecisions((old) => ({
      ...old,
      [complaintId]: {
        ...old[complaintId],
        [field]: value
      }
    }));
  };

  const submitDecision = async (complaintId, action) => {
    const decision = decisions[complaintId] || {};

    if (action === "REOPEN" && !decision.remarks?.trim()) {
      setMessage("Please explain why the complaint is not resolved.");
      return;
    }

    try {
      setMessage("");
      await api.patch(`/complaints/${complaintId}/confirm-resolution`, {
        action,
        remarks: decision.remarks || "",
        feedback: decision.feedback || "",
        rating: decision.rating || null
      });

      setMessage(
        action === "CONFIRM"
          ? "Thank you! Your complaint has been resolved."
          : "Your complaint has been reopened."
      );

      setDecisions((old) => ({
        ...old,
        [complaintId]: { remarks: "", feedback: "", rating: "" }
      }));

      await loadComplaints();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to submit your response."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const getStatusClass = (status) => {
    return status?.toLowerCase().replaceAll("_", "-");
  };

  return (
    <DashboardLayout
      title="My Complaints"
      subtitle="Track your complaints, view status timelines, and verify completed work."
    >
      <div className="page-header-bar">
        <div />
        <Link to="/new-complaint" className="primary-link">
          + Submit New Complaint
        </Link>
      </div>

      {message && <div className="resolution-message">{message}</div>}

      {loading ? (
        <div className="empty-state">
          <p>Loading complaints...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="empty-state">
          <h3>No complaints submitted yet</h3>
          <p>Click "Submit New Complaint" above to report a campus or hostel issue.</p>
        </div>
      ) : (
        <div className="complaint-list">
          {complaints.map((complaint) => {
            const decision = decisions[complaint._id] || {};
            const isExpanded = expandedId === complaint._id;

            return (
              <div className="complaint-item" key={complaint._id}>
                <div className="complaint-item-top">
                  <span className="complaint-id">
                    {complaint.complaintId}
                  </span>

                  <span
                    className={`status-badge ${getStatusClass(
                      complaint.status
                    )}`}
                  >
                    {complaint.status.replaceAll("_", " ")}
                  </span>
                </div>

                <h3>{complaint.title}</h3>
                <p className="complaint-description">{complaint.description}</p>

                <ImageEvidence
                  beforeImages={complaint.beforeImages || []}
                  afterImages={complaint.afterImages || []}
                />

                <div className="complaint-meta">
                  <span>{complaint.domain}</span>
                  {complaint.hostelWing && <span>{complaint.hostelWing}</span>}
                  <span>{complaint.category}</span>
                  <span>Priority: {complaint.priority}</span>
                  {complaint.assignedTo && (
                    <span>Assigned Staff: {complaint.assignedTo.name}</span>
                  )}
                </div>

                <p className="complaint-date">
                  Submitted: {formatDate(complaint.createdAt)}
                </p>

                <div className="action-row">
                  <button
                    type="button"
                    className="timeline-toggle"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : complaint._id)
                    }
                  >
                    {isExpanded
                      ? "Hide Complaint Timeline"
                      : "View Full Timeline"}
                  </button>
                </div>

                {isExpanded && (
                  <div className="complaint-timeline">
                    <h3>Complaint Timeline</h3>

                    {complaint.statusHistory?.length > 0 ? (
                      complaint.statusHistory.map((entry, index) => (
                        <div
                          className="timeline-entry"
                          key={`${complaint._id}-${index}`}
                        >
                          <div className="timeline-dot" />

                          <div className="timeline-content">
                            <strong>
                              {entry.status.replaceAll("_", " ")}
                            </strong>

                            <p className="timeline-date">
                              {formatDate(entry.changedAt)}
                            </p>

                            {entry.actorRole && (
                              <p>
                                <strong>Updated by:</strong>{" "}
                                {entry.changedBy?.name ||
                                  entry.actorRole.replaceAll("_", " ")}
                              </p>
                            )}

                            {entry.remarks && (
                              <p>
                                <strong>Remarks:</strong> {entry.remarks}
                              </p>
                            )}

                            {entry.feedback && (
                              <p>
                                <strong>Student Feedback:</strong>{" "}
                                {entry.feedback}
                              </p>
                            )}

                            {entry.rating && (
                              <p>
                                <strong>Student Rating:</strong>{" "}
                                {entry.rating}/5
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p>No timeline information available.</p>
                    )}
                  </div>
                )}

                {complaint.status === "AWAITING_CONFIRMATION" && (
                  <div className="resolution-panel">
                    <h3>Verify Complaint Resolution</h3>

                    <p className="complaint-description">
                      The maintenance team has submitted this complaint for your
                      confirmation. Please review the completion proof photos and
                      confirm whether the issue has been resolved.
                    </p>

                    <label>Feedback (Optional)</label>
                    <textarea
                      rows="3"
                      placeholder="Share your experience..."
                      value={decision.feedback || ""}
                      onChange={(e) =>
                        updateDecision(
                          complaint._id,
                          "feedback",
                          e.target.value
                        )
                      }
                    />

                    <label>Rate the Resolution (Optional)</label>
                    <select
                      value={decision.rating || ""}
                      onChange={(e) =>
                        updateDecision(complaint._id, "rating", e.target.value)
                      }
                    >
                      <option value="">Select rating</option>
                      <option value="1">1 - Very Poor</option>
                      <option value="2">2 - Poor</option>
                      <option value="3">3 - Average</option>
                      <option value="4">4 - Good</option>
                      <option value="5">5 - Excellent</option>
                    </select>

                    <label>
                      Reopening Remarks (Required only when reopening)
                    </label>
                    <textarea
                      rows="3"
                      placeholder="Explain what is still not fixed..."
                      value={decision.remarks || ""}
                      onChange={(e) =>
                        updateDecision(complaint._id, "remarks", e.target.value)
                      }
                    />

                    <div className="resolution-actions">
                      <button
                        type="button"
                        className="confirm-button"
                        onClick={() =>
                          submitDecision(complaint._id, "CONFIRM")
                        }
                      >
                        Confirm Resolved
                      </button>

                      <button
                        type="button"
                        className="reopen-button"
                        onClick={() => submitDecision(complaint._id, "REOPEN")}
                      >
                        Reopen Issue
                      </button>
                    </div>
                  </div>
                )}

                {complaint.status === "RESOLVED" && (
                  <p className="resolved-message">
                    This complaint has been confirmed as resolved.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}