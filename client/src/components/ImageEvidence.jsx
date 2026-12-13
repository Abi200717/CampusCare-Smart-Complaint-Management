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
  if (!images || images.length === 0) {
    return (
      <div className="evidence-section">
        <h4>{title}</h4>
        <p className="no-evidence">No photos uploaded.</p>
      </div>
    );
  }

  return (
    <div className="evidence-section">
      <h4>{title}</h4>

      <div className="evidence-grid">
        {images.map((image, index) => (
          <a
            key={image._id || image.url || index}
            href={getImageUrl(image.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="evidence-image-link"
          >
            <img
              src={getImageUrl(image.url)}
              alt={`${title} ${index + 1}`}
              className="evidence-image"
              loading="lazy"
            />
          </a>
        ))}
      </div>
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