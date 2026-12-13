import React from "react";
import "./ImageEvidence.css";

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return `${API_ORIGIN}${url.startsWith("/") ? "" : "/"}${url}`;
};

function ImageGallery({ title, images = [] }) {
  return (
    <div className="evidence-section">
      <h4>{title}</h4>

      {!images || images.length === 0 ? (
        <p className="no-evidence">No photos uploaded.</p>
      ) : (
        <div className="evidence-grid">
          {images.map((image, index) => {
            const rawUrl = typeof image === "string" ? image : image?.url;
            const fullUrl = getImageUrl(rawUrl);

            return (
              <a
                key={image?._id || rawUrl || index}
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="evidence-image-link"
              >
                <img
                  src={fullUrl}
                  alt={image?.originalName || `${title} ${index + 1}`}
                  className="evidence-image"
                  loading="lazy"
                />
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ImageEvidence({ beforeImages = [], afterImages = [] }) {
  return (
    <div className="image-evidence">
      <ImageGallery
        title="Before Repair – Issue Photos"
        images={beforeImages}
      />

      <ImageGallery
        title="After Repair – Completion Proof"
        images={afterImages}
      />
    </div>
  );
}