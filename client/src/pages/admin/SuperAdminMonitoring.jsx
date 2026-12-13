import { useEffect, useState } from "react";
import api from "../../services/api";
import ImageEvidence from "../../components/ImageEvidence";

export default function SuperAdminMonitoring() {
  const [filter, setFilter] = useState("ALL");
  const [complaints, setComplaints] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    submitted: 0,
    inProgress: 0,
    resolved: 0
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const filters = {
    ALL: "",
    CAMPUS: "?domain=CAMPUS",
    MENS: "?domain=HOSTEL&hostelWing=MENS",
    LADIES: "?domain=HOSTEL&hostelWing=LADIES"
  };

  const loadMonitoringData = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await api.get(`/admin/complaints${filters[filter]}`);
      setComplaints(response.data.complaints);
      setCounts(response.data.filteredCounts || response.data.counts);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to load monitoring data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonitoringData();
  }, [filter]);

  const filterButtons = [
    { value: "ALL", label: "All Complaints" },
    { value: "CAMPUS", label: "Campus" },
    { value: "MENS", label: "Men's Hostel" },
    { value: "LADIES", label: "Ladies' Hostel" }
  ];

  return (
    <div className="complaint-page">
      <div className="complaint-list-header">
        <div>
          <h2>Central Monitoring</h2>
          <p>Monitor all campus and hostel operations.</p>
        </div>
      </div>

      <div className="monitoring-filters">
        {filterButtons.map((item) => (
          <button
            key={item.value}
            className={
              filter === item.value ? "filter-button active" : "filter-button"
            }
            onClick={() => setFilter(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {message && <p>{message}</p>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>{counts.total}</h3>
          <p>Total Complaints</p>
        </div>

        <div className="stat-card">
          <h3>{counts.submitted}</h3>
          <p>Submitted / Unassigned</p>
        </div>

        <div className="stat-card">
          <h3>{counts.inProgress}</h3>
          <p>In Progress</p>
        </div>

        <div className="stat-card">
          <h3>{counts.resolved}</h3>
          <p>Resolved</p>
        </div>
      </div>

      <div className="complaint-list-container">
        <h3>
          {filterButtons.find((item) => item.value === filter)?.label}
        </h3>

        {loading ? (
          <p>Loading complaints...</p>
        ) : complaints.length === 0 ? (
          <p>No complaints available in this category.</p>
        ) : (
          <div className="complaint-list">
            {complaints.map((complaint) => (
              <div className="complaint-item" key={complaint._id}>
                <div className="complaint-item-top">
                  <strong>{complaint.complaintId}</strong>
                  <span>
                    {complaint.status.replaceAll("_", " ")}
                  </span>
                </div>

                <h3>{complaint.title}</h3>
                <p>{complaint.description}</p>

                <ImageEvidence
                  beforeImages={complaint.beforeImages || []}
                  afterImages={complaint.afterImages || []}
                />

                <p>
                  <strong>Domain:</strong> {complaint.domain}
                </p>

                {complaint.hostelWing && (
                  <p>
                    <strong>Hostel Wing:</strong> {complaint.hostelWing}
                  </p>
                )}

                <p>
                  <strong>Student:</strong>{" "}
                  {complaint.studentId?.name || "Student"}
                </p>

                <p>
                  <strong>Assigned Staff:</strong>{" "}
                  {complaint.assignedTo?.name || "Not assigned"}
                </p>

                <p>
                  <strong>Priority:</strong> {complaint.priority}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}