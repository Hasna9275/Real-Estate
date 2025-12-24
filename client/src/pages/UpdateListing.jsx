import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../assets/updateListing.css";

export default function UpdateListing() {
  const [newFiles, setNewFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const navigate = useNavigate();
  const params = useParams();

  const [imageError, setImageError] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    imageUrls: [],
  });

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await fetch(`/api/listing/get/${params.listingId}`);
        const data = await res.json();

        if (data.success === false) return;

        setFormData(data);
        setImagePreviews(data.imageUrls || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchListing();
  }, [params.listingId]);

  const handleImageSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const totalImages =
      formData.imageUrls.length + newFiles.length + selectedFiles.length;

    if (totalImages > 6) {
      setImageError("Maximum 6 images allowed");
      return;
    }

    setNewFiles((prev) => [...prev, ...selectedFiles]);
    const previews = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );
    setImagePreviews((prev) => [...prev, ...previews]);
  };

  const handleDeleteImage = (index) => {
    const existingCount = formData.imageUrls.length;

    if (index < existingCount) {
      const updatedUrls = formData.imageUrls.filter((_, i) => i !== index);
      setFormData((prev) => ({ ...prev, imageUrls: updatedUrls }));
      setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    } else {
      const fileIndex = index - existingCount;
      setNewFiles((prev) => prev.filter((_, i) => i !== fileIndex));
      URL.revokeObjectURL(imagePreviews[index]);
      setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const handleChange = (e) => {
    const { id, type, checked, value } = e.target;

    if (id === "sale" || id === "rent") {
      setFormData((prev) => ({ ...prev, type: id }));
      return;
    }

    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [id]: checked }));
      return;
    }

    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setImageError("");

    if (imagePreviews.length === 0) {
      setImageError("At least one image required");
      return;
    }

    if (+formData.discountPrice > +formData.regularPrice) {
      setError("Discount price must be lower");
      return;
    }

    try {
      setLoading(true);
      const form = new FormData();

      Object.keys(formData).forEach((key) => {
        if (key !== "imageUrls") {
          form.append(key, formData[key]);
        }
      });

      formData.imageUrls.forEach((url) =>
        form.append("existingImageUrls", url)
      );

      newFiles.forEach((file) => form.append("newImages", file));

      const res = await fetch(`/api/listing/update/${params.listingId}`, {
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
      setError("Something went wrong");
    }
  };

  return (
    <main className="update-page">
      <h1 className="update-title">Update Listing</h1>

      <form onSubmit={handleSubmit} className="update-form">
        {/* LEFT */}
        <div className="form-left">
          <input
            id="name"
            placeholder="Name"
            className="input"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <textarea
            id="description"
            placeholder="Description"
            className="input textarea"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <input
            id="address"
            placeholder="Address"
            className="input"
            value={formData.address}
            onChange={handleChange}
            required
          />

          <div className="checkbox-group">
            <label><input type="checkbox" id="sale" checked={formData.type === "sale"} onChange={handleChange} /> Sell</label>
            <label><input type="checkbox" id="rent" checked={formData.type === "rent"} onChange={handleChange} /> Rent</label>
            <label><input type="checkbox" id="parking" checked={formData.parking} onChange={handleChange} /> Parking</label>
            <label><input type="checkbox" id="furnished" checked={formData.furnished} onChange={handleChange} /> Furnished</label>
            <label><input type="checkbox" id="offer" checked={formData.offer} onChange={handleChange} /> Offer</label>
          </div>

          <div className="number-group">
            <input type="number" id="bedrooms" value={formData.bedrooms} onChange={handleChange} className="input small" />
            <input type="number" id="bathrooms" value={formData.bathrooms} onChange={handleChange} className="input small" />
            <input type="number" id="regularPrice" value={formData.regularPrice} onChange={handleChange} className="input small" />
            {formData.offer && (
              <input type="number" id="discountPrice" value={formData.discountPrice} onChange={handleChange} className="input small" />
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div className="form-right">
          <p className="image-info">Images (max 6)</p>

          <input type="file" multiple accept="image/*" onChange={handleImageSelect} className="file-input" />

          {imageError && <p className="error-text">{imageError}</p>}

          <div className="image-grid">
            {imagePreviews.map((src, i) => (
              <div key={i} className="image-box">
                <img src={src} alt="" />
                <button type="button" onClick={() => handleDeleteImage(i)}>X</button>
              </div>
            ))}
          </div>

          <button disabled={loading} className="submit-btn">
            {loading ? "Updating..." : "Update Listing"}
          </button>

          {error && <p className="error-text">{error}</p>}
        </div>
      </form>
    </main>
  );
}
