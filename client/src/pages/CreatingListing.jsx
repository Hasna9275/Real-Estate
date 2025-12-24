import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../assets/creatingListing.css";

export default function CreatingListing() {
  const [files, setFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageError, setImageError] = useState("");
  const [imagesUploaded, setImagesUploaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    type: "rent",
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });

  const handleImageSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 6) {
      setImageError("You can upload a maximum of 6 images.");
      return;
    }
    setFiles([...files, ...selectedFiles]);
    setImagePreviews((prev) => [
      ...prev,
      ...selectedFiles.map((file) => URL.createObjectURL(file)),
    ]);
    setImagesUploaded(false);
    setImageError("");
  };

  const handleDeleteImage = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  const handleImageSubmit = () => {
    if (files.length === 0) {
      setImageError("Please select at least one image.");
      return;
    }
    setImagesUploaded(true);
    setImageError("");
  };

  const handleChange = (e) => {
    const { id, type, checked, value } = e.target;

    if (id === "sale" || id === "rent") {
      setFormData((prev) => ({ ...prev, type: id }));
      return;
    }

    if (["parking", "furnished", "offer"].includes(id)) {
      setFormData((prev) => ({ ...prev, [id]: checked }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [id]: type === "number" ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!imagesUploaded) {
      setImageError("Please upload images first.");
      return;
    }

    if (formData.discountPrice > formData.regularPrice) {
      setError("Discount price must be lower than regular price.");
      return;
    }

    try {
      setLoading(true);
      const form = new FormData();
      Object.entries(formData).forEach(([k, v]) => form.append(k, v));
      files.forEach((file) => form.append("image", file));

      const res = await fetch("/api/listing/create", {
        method: "POST",
        credentials: "include",
        body: form,
      });

      const data = await res.json();
      setLoading(false);

      if (!data.success) {
        setError(data.message);
        return;
      }

      navigate(`/listing/${data.listing._id}`);
    } catch {
      setLoading(false);
      setError("Something went wrong.");
    }
  };

  return (
    <main className="create-wrapper">
      <h1 className="create-title">Create a New Listing</h1>

      <form onSubmit={handleSubmit} className="create-form">
        {/* LEFT */}
        <div className="form-left">
          <input className="input" id="name" placeholder="Listing name" onChange={handleChange} />
          <textarea className="input textarea" id="description" placeholder="Description" onChange={handleChange} />
          <input className="input" id="address" placeholder="Address" onChange={handleChange} />

          <div className="checkbox-group">
            {["sale", "rent", "parking", "furnished", "offer"].map((item) => (
              <label key={item} className="checkbox-item">
                <input
                  type="checkbox"
                  id={item}
                  checked={formData[item] || formData.type === item}
                  onChange={handleChange}
                />
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </label>
            ))}
          </div>

          <div className="number-grid">
            {["bedrooms", "bathrooms", "regularPrice"].map((f) => (
              <input
                key={f}
                type="number"
                id={f}
                className="input"
                placeholder={f}
                onChange={handleChange}
              />
            ))}

            {formData.offer && (
              <input
                type="number"
                id="discountPrice"
                className="input"
                placeholder="Discount price"
                onChange={handleChange}
              />
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="form-right">
          <div className="upload-box">
            <input type="file" multiple accept="image/*" onChange={handleImageSelect} />
            <button type="button" onClick={handleImageSubmit} className="upload-btn">
              Upload Images
            </button>
          </div>

          {imageError && <p className="error-text">{imageError}</p>}

          <div className="image-grid">
            {imagePreviews.map((src, i) => (
              <div key={i} className="image-wrapper">
                <img src={src} alt="" />
                <button
                  type="button"
                  onClick={() => handleDeleteImage(i)}
                  className="delete-btn"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? "Creating..." : "Create Listing"}
          </button>

          {error && <p className="error-text">{error}</p>}
        </div>
      </form>
    </main>
  );
}
