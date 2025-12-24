import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore from "swiper";
import { useSelector } from "react-redux";
import { Navigation } from "swiper/modules";
import "swiper/css/bundle";
import {
  FaBed,
  FaBath,
  FaParking,
  FaChair,
  FaMapMarkerAlt,
} from "react-icons/fa";
import Contact from "../components/Contact.jsx";
import "../assets/listing.css";

export default function Listing() {
  SwiperCore.use([Navigation]);

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [contact, setContact] = useState(false);

  const params = useParams();
  const currentUser = useSelector((state) => state.user);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/listing/get/${params.listingId}`);
        const data = await res.json();
        console.log(data)

        if (data.success === false) {
          setError(true);
          setLoading(false);
          return;
        }

        setListing(data);
        setLoading(false);
        setError(false);
      } catch {
        setError(true);
        setLoading(false);
      }
    };

    fetchListing();
  }, [params.listingId]);

  if (loading) {
    return <p className="listing-loading">Loading...</p>;
  }

  if (error) {
    return <p className="listing-error">Something went wrong!</p>;
  }

  return (
    <main className="listing-page">
      {/* IMAGE SLIDER */}
      {listing?.imageUrls && (
        <Swiper navigation>
          {listing.imageUrls.map((url) => (
            <SwiperSlide key={url}>
              <div
                className="listing-slider-image"
                style={{
                  backgroundImage: `url(http://localhost:3000${url})`,
                }}
              ></div>
            </SwiperSlide>
          ))}
        </Swiper>
      )}

      {/* DETAILS */}
      <div className="listing-container">
        <p className="listing-title">
          {listing.name} - $
          {listing.offer
            ? listing.discountPrice.toLocaleString("en-US")
            : listing.regularPrice.toLocaleString("en-US")}
          {listing.type === "rent" && " / month"}
        </p>

        <p className="listing-address">
          <FaMapMarkerAlt className="address-icon" />
          {listing.address}
        </p>

        <div className="listing-badges">
          <p className="badge green">
            {listing.type === "rent" ? "For Rent" : "For Sale"}
          </p>

          {listing.offer && (
            <p className="badge red">
               ${listing.regularPrice - listing.discountPrice} OFF
            </p>
          )}
        </div>

        <p className="listing-description">
          <span>Description: </span>
          {listing.description}
        </p>

        <ul className="listing-features">
          <li>
            <FaBed />{" "}
            {listing.bedrooms > 1
              ? `${listing.bedrooms} beds`
              : `${listing.bedrooms} bed`}
          </li>

          <li>
            <FaBath />{" "}
            {listing.bathrooms > 1
              ? `${listing.bathrooms} baths`
              : `${listing.bathrooms} bath`}
          </li>

          <li>
            <FaParking />{" "}
            {listing.parking ? "Parking spot" : "No Parking"}
          </li>

          <li>
            <FaChair />{" "}
            {listing.furnished ? "Furnished" : "Unfurnished"}
          </li>
        </ul>

        {currentUser &&
          listing.userRef !== currentUser._id &&
          !contact && (
            <button
              className="contact-btn"
              onClick={() => setContact(true)}
            >
              Contact landlord
            </button>
          )}

        {contact && <Contact listing={listing} />}
      </div>
    </main>
  );
}
