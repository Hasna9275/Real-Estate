import { Link } from "react-router-dom";
import { MdLocationOn } from "react-icons/md";
import "../assets/listingItem.css";

export default function ListingItem({ listing }) {
  // Safe fallbacks
  const bedrooms =
    listing?.bedrooms !== undefined && listing?.bedrooms !== null
      ? listing.bedrooms
      : 0;

  const bathrooms =
    listing?.bathrooms !== undefined && listing?.bathrooms !== null
      ? listing.bathrooms
      : 0;

  const price = listing?.offer
    ? listing?.discountPrice
    : listing?.regularPrice;

  return (
    <div className="listing-card">
      <Link to={`/listing/${listing._id}`} className="listing-link">
        {/* Image */}
        {listing?.imageUrls?.length > 0 ? (
          <img
            src={`http://localhost:3000${listing.imageUrls[0]}`}
            alt="listing cover"
            className="listing-image"
          />
        ) : (
          <div className="listing-image placeholder">No Image</div>
        )}

        <div className="listing-content">
          {/* Title */}
          <p className="listing-title">{listing?.name}</p>

          {/* Location */}
          <div className="listing-location">
            <MdLocationOn className="location-icon" />
            <p className="listing-address">{listing?.address}</p>
          </div>

          {/* Description */}
          <p className="listing-description">{listing?.description}</p>

          {/* Price */}
          <p className="listing-price">
            ${price?.toLocaleString("en-US")}
            {listing?.type === "rent" && " / month"}
          </p>

          {/* Beds & Baths */}
          <div className="listing-info">
            <div className="info-item">
              {bedrooms} {bedrooms === 1 ? "bed" : "beds"}
            </div>

            <div className="info-item">
              {bathrooms} {bathrooms === 1 ? "bath" : "baths"}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}
