import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "./AnalyticsDashboard.css";

const formatLabel = (value) => {
  if (!value) return "Unknown";
  return String(value)
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatNumber = (value) => {
  if (value == null) return "N/A";
  return Number(value).toLocaleString();
};

function MetricCard({ title, value, subtitle, icon }) {
  return (
    <div className="analytics-metric-card">
      <div className="metric-card-top">
        <span>{title}</span>
        <span className="metric-icon">{icon}</span>
      </div>

      <h2>{value}</h2>

      <p>{subtitle}</p>
    </div>
  );
}

function BreakdownCard({ title, items = [] }) {
  const maxCount = Math.max(...items.map((item) => item.count), 1);

  return (
    <section className="analytics-panel">
      <h3>{title}</h3>

      {items.length === 0 ? (
        <p className="analytics-empty">No data available.</p>
      ) : (
        <div className="breakdown-list">
          {items.map((item, index) => (
            <div className="breakdown-item" key={`${item._id}-${index}`}>
              <div className="breakdown-label">
                <span>{formatLabel(item._id)}</span>
                <strong>{item.count}</strong>
              </div>

              <div className="breakdown-track">
                <div
                  className="breakdown-fill"
                  style={{ width: `${(item.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const loadAnalytics = async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/analytics/dashboard", {
        params: filters
      });

      setAnalytics(response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const applyFilters = (e) => {
    e.preventDefault();

    if (startDate && endDate && startDate > endDate) {
      setError("Start date cannot be after end date.");
      return;
    }

    loadAnalytics({
      ...(startDate && { startDate }),
      ...(endDate && { endDate })
    });
  };

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");
    loadAnalytics();
  };

  const downloadCSV = async () => {
    try {
      setExporting(true);
      setError("");

      const response = await api.get("/analytics/reports.csv", {
        params: {
          ...(startDate && { startDate }),
          ...(endDate && { endDate })
        },
        responseType: "blob"
      });

      const blob = new Blob([response.data], {
        type: "text/csv;charset=utf-8;"
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "campuscare-complaint-report.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Unable to download the report.");
    } finally {
      setExporting(false);
    }
  };

  if (loading && !analytics) {
    return (
      <div className="analytics-page">
        <p>Loading analytics...</p>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="analytics-page">
        <h2>Analytics Dashboard</h2>
        <p className="analytics-error">
          {error || "No analytics data available."}
        </p>

        <button onClick={() => loadAnalytics()}>Retry</button>
      </div>
    );
  }

  const summary = analytics.summary;
  const breakdowns = analytics.breakdowns;
  const staff = analytics.staffPerformance || [];

  return (
    <div className="analytics-page">
      {/* Header */}
      <div className="analytics-header">
        <div>
          <p className="analytics-eyebrow">CAMPUSCARE REPORTING</p>
          <h1>Analytics Dashboard</h1>
          <p>Monitor complaints, resolutions and staff performance.</p>
        </div>

        <div className="analytics-header-actions">
          <button
            className="analytics-secondary-button"
            onClick={() => window.print()}
          >
            Print Report
          </button>

          <button
            className="analytics-primary-button"
            onClick={downloadCSV}
            disabled={exporting}
          >
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {/* Date filters */}
      <form className="analytics-filter" onSubmit={applyFilters}>
        <div>
          <label>From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div>
          <label>To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button type="submit">Apply Filters</button>

        <button
          type="button"
          className="filter-reset"
          onClick={clearFilters}
        >
          Clear
        </button>
      </form>

      {error && <p className="analytics-error">{error}</p>}

      {/* Summary cards */}
      <section className="analytics-metrics">
        <MetricCard
          title="Total Complaints"
          value={formatNumber(summary.totalComplaints)}
          subtitle="Complaints received"
          icon="▤"
        />

        <MetricCard
          title="Resolved"
          value={formatNumber(summary.resolvedComplaints)}
          subtitle={`${summary.resolutionRate}% resolution rate`}
          icon="✓"
        />

        <MetricCard
          title="Pending"
          value={formatNumber(summary.pendingComplaints)}
          subtitle="Not yet resolved"
          icon="◷"
        />

        <MetricCard
          title="Average Rating"
          value={
            summary.averageRating == null ? "N/A" : `${summary.averageRating} / 5`
          }
          subtitle={`${summary.totalRatings} student ratings`}
          icon="★"
        />

        <MetricCard
          title="Avg. Resolution Time"
          value={
            summary.averageResolutionHours == null
              ? "N/A"
              : `${summary.averageResolutionHours} hrs`
          }
          subtitle="Submission to confirmation"
          icon="⌛"
        />
      </section>

      {/* Complaint breakdowns */}
      <div className="analytics-section-heading">
        <h2>Complaint Analysis</h2>
        <p>Distribution of complaints across different groups.</p>
      </div>

      <section className="analytics-breakdowns">
        <BreakdownCard title="By Status" items={breakdowns.status} />
        <BreakdownCard title="By Category" items={breakdowns.category} />
        <BreakdownCard title="By Domain" items={breakdowns.domain} />
        <BreakdownCard
          title="By Hostel Wing"
          items={breakdowns.hostelWing.filter(
            (item) => item._id !== "NOT_APPLICABLE"
          )}
        />
      </section>

      {/* Staff performance */}
      <section className="analytics-panel staff-performance">
        <div className="staff-performance-header">
          <div>
            <h2>Staff Performance</h2>
            <p>Complaint resolution and student feedback metrics.</p>
          </div>
        </div>

        {staff.length === 0 ? (
          <p className="analytics-empty">
            No staff performance data available.
          </p>
        ) : (
          <div className="analytics-table-wrapper">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Staff Member</th>
                  <th>Role</th>
                  <th>Wing</th>
                  <th>Assigned</th>
                  <th>Resolved</th>
                  <th>Resolution Rate</th>
                  <th>Avg. Rating</th>
                  <th>Avg. Time (hrs)</th>
                </tr>
              </thead>

              <tbody>
                {staff.map((person) => (
                  <tr key={person.staffId}>
                    <td>
                      <strong>{person.name}</strong>
                      <small>{person.email}</small>
                    </td>

                    <td>{formatLabel(person.role)}</td>
                    <td>{person.hostelWing || "—"}</td>
                    <td>{person.assignedCount}</td>
                    <td>{person.resolvedCount}</td>
                    <td>{person.resolutionRate}%</td>

                    <td>
                      {person.averageRating == null
                        ? "N/A"
                        : `${person.averageRating} / 5`}
                    </td>

                    <td>
                      {person.averageResolutionHours == null
                        ? "N/A"
                        : person.averageResolutionHours}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="analytics-footer">
        CampusCare – Complaint Analytics & Resolution Report
      </p>
    </div>
  );
}