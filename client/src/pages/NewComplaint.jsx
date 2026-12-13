import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

function NewComplaint() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    domain: "CAMPUS",
    category: "ELECTRICAL",
    title: "",
    description: "",
    priority: "MEDIUM",
    building: "",
    area: "",
    roomNumber: "",
    hostelName: user?.hostelDetails?.hostelName || "",
    hostelBlock: user?.hostelDetails?.block || ""
  });

  const [beforeImages, setBeforeImages] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isHosteller = user?.studentType === "HOSTELLER";

  const previewUrls = useMemo(
    () => beforeImages.map((file) => URL.createObjectURL(file)),
    [beforeImages]
  );

  useEffect(() => {
    return () => {
      previewUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewUrls]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files || []);

    if (files.length > 4) {
      alert("You can upload a maximum of 4 images.");
      e.target.value = "";
      setBeforeImages([]);
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      alert("Each image must be 5 MB or smaller.");
      e.target.value = "";
      setBeforeImages([]);
      return;
    }

    setBeforeImages(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const location =
      form.domain === "CAMPUS"
        ? {
            building: form.building,
            area: form.area,
            roomNumber: form.roomNumber
          }
        : {
            hostelName: form.hostelName,
            hostelBlock: form.hostelBlock,
            roomNumber: form.roomNumber
          };

    try {
      const data = new FormData();
      data.append("domain", form.domain);
      data.append("category", form.category);
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("priority", form.priority);
      data.append("location", JSON.stringify(location));

      beforeImages.forEach((file) => {
        data.append("beforeImages", file);
      });

      const response = await api.post("/complaints", data);

      alert(
        `Complaint submitted successfully!\nComplaint ID: ${response.data.complaint.complaintId}`
      );
      navigate("/my-complaints");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit complaint."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="complaint-page">
      <div className="complaint-form-card">
        <h1>Submit a Complaint</h1>

        <p className="complaint-subtitle">
          Tell us about the issue so the appropriate team can address it.
        </p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label>Complaint Domain</label>

          <select
            name="domain"
            value={form.domain}
            onChange={(e) => {
              handleChange(e);
              setForm((previous) => ({
                ...previous,
                domain: e.target.value,
                roomNumber: ""
              }));
            }}
          >
            <option value="CAMPUS">Campus</option>

            {isHosteller && <option value="HOSTEL">Hostel</option>}
          </select>

          <label>Complaint Category</label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="ELECTRICAL">Electrical</option>
            <option value="PLUMBING">Plumbing</option>
            <option value="CLEANLINESS">Cleanliness</option>
            <option value="FURNITURE">Furniture</option>
            <option value="INTERNET">Internet</option>
            <option value="WATER_SUPPLY">Water Supply</option>
            <option value="LIGHTING">Lighting</option>
            <option value="CLASSROOM">Classroom</option>
            <option value="RESTROOM">Restroom</option>
            <option value="HOSTEL_MAINTENANCE">Hostel Maintenance</option>
            <option value="OTHER">Other</option>
          </select>

          <label>Complaint Title</label>

          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter a short title"
            maxLength={100}
            required
          />

          <label>Description</label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe the problem in detail..."
            rows="5"
            maxLength={2000}
            required
          />

          <h3>Location Details</h3>

          {form.domain === "CAMPUS" ? (
            <>
              <label>Building</label>

              <input
                name="building"
                value={form.building}
                onChange={handleChange}
                placeholder="e.g. ECE Block"
                required
              />

              <label>Area</label>

              <input
                name="area"
                value={form.area}
                onChange={handleChange}
                placeholder="e.g. Classroom, Laboratory"
                required
              />

              <label>Room Number (optional)</label>

              <input
                name="roomNumber"
                value={form.roomNumber}
                onChange={handleChange}
                placeholder="Enter room number"
              />
            </>
          ) : (
            <>
              <label>Hostel Name</label>

              <input
                name="hostelName"
                value={form.hostelName}
                onChange={handleChange}
                required
              />

              <label>Hostel Block</label>

              <input
                name="hostelBlock"
                value={form.hostelBlock}
                onChange={handleChange}
                required
              />

              <label>Room Number</label>

              <input
                name="roomNumber"
                value={form.roomNumber}
                onChange={handleChange}
                required
              />
            </>
          )}

          <label>Priority</label>

          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>

          <div className="form-group">
            <label htmlFor="beforeImages">Upload Issue Photos (Optional)</label>

            <p className="form-hint">
              Upload up to 4 photos showing the issue. Maximum 5 MB each.
            </p>

            <input
              id="beforeImages"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageChange}
            />

            <p className="form-hint">
              {beforeImages.length} image(s) selected
            </p>

            {previewUrls.length > 0 && (
              <div className="selected-image-preview">
                {previewUrls.map((src, index) => (
                  <img
                    key={`${beforeImages[index]?.name}-${index}`}
                    src={src}
                    alt={`Selected issue ${index + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Complaint"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default NewComplaint;