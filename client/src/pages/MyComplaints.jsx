import { useEffect, useState } from "react";
import api from "../services/api";
import ImageEvidence from "../components/ImageEvidence";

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

  if (loading) {
    return <div className="complaint-page">Loading complaints...</div>;
  }

  return (
    <div className="complaint-page">
      <div className="complaint-list-header">
        <div>
          <h2>My Complaints</h2>
          <p>Track your complaints and verify completed work.</p>
        </div>
      </div>

      {message && <div className="resolution-message">{message}</div>}

      {complaints.length === 0 ? (
        <div className="complaint-form-card">
          <h3>No complaints submitted yet.</h3>
          <p>Your submitted complaints will appear here.</p>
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
                <p>{complaint.description}</p>

                <ImageEvidence
                  beforeImages={complaint.beforeImages || []}
                  afterImages={complaint.afterImages || []}
                />

                <div className="complaint-meta">
                  <span>{complaint.domain}</span>
                  {complaint.hostelWing && <span>{complaint.hostelWing}</span>}
                  <span>{complaint.category}</span>
                  <span>Priority: {complaint.priority}</span>
                </div>

                <p className="complaint-date">
                  Submitted: {formatDate(complaint.createdAt)}
                </p>

                {complaint.assignedTo && (
                  <p>
                    <strong>Assigned Staff:</strong>{" "}
                    {complaint.assignedTo.name}
                  </p>
                )}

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

                    <p>
                      The maintenance team has submitted this complaint for your
                      confirmation. Please check whether the issue has actually
                      been fixed.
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
    </div>
  );
}