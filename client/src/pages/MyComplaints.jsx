import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {
    try {
      const response = await api.get("/complaints/my");
      setComplaints(response.data.complaints);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const formatStatus = (status) => {
    return status.replaceAll("_", " ");
  };

  if (loading) {
    return <div className="complaint-page">Loading complaints...</div>;
  }

  return (
    <div className="complaint-page">
      <div className="complaint-list-container">
        <div className="complaint-list-header">
          <div>
            <h1>My Complaints</h1>
            <p>Track the complaints you have submitted.</p>
          </div>

          <Link to="/new-complaint" className="primary-link">
            + New Complaint
          </Link>
        </div>

        {error && <div className="error">{error}</div>}

        {!error && complaints.length === 0 ? (
          <div className="empty-state">
            <div>📋</div>
            <h3>No complaints submitted yet</h3>
            <p>Your submitted complaints will appear here.</p>

            <Link to="/new-complaint">Submit your first complaint</Link>
          </div>
        ) : (
          <div className="complaint-list">
            {complaints.map((complaint) => (
              <div className="complaint-item" key={complaint._id}>
                <div className="complaint-item-top">
                  <span className="complaint-id">
                    {complaint.complaintId}
                  </span>

                  <span
                    className={`status-badge ${complaint.status.toLowerCase()}`}
                  >
                    {formatStatus(complaint.status)}
                  </span>
                </div>

                <h3>{complaint.title}</h3>

                <p>{complaint.description}</p>

                <div className="complaint-meta">
                  <span>{complaint.domain}</span>
                  {complaint.hostelWing && (
                    <span>{complaint.hostelWing} HOSTEL</span>
                  )}
                  <span>{complaint.category.replaceAll("_", " ")}</span>
                  <span>{complaint.priority} Priority</span>
                </div>

                <div className="complaint-date">
                  Submitted:{" "}
                  {new Date(complaint.createdAt).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyComplaints;