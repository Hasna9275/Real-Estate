import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../assets/home.css';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css/bundle';
import ListingItem from '../components/ListingItem.jsx';

export default function Home() {
  const [offerListings, setOfferListings] = useState([]);
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);

  useEffect(() => {
    const fetchOfferListings = async () => {
      try {
        const res = await fetch('/api/listing/get?offer=true&limit=4');
        const data = await res.json();
        setOfferListings(data);
        fetchRentListings();
      } catch (error) {
        console.log(error);
      }
    };

    const fetchRentListings = async () => {
      try {
        const res = await fetch('/api/listing/get?type=rent&limit=4');
        const data = await res.json();
        setRentListings(data);
        fetchSaleListings();
      } catch (error) {
        console.log(error);
      }
    };

    const fetchSaleListings = async () => {
      try {
        const res = await fetch('/api/listing/get?type=sale&limit=4');
        const data = await res.json();
        setSaleListings(data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchOfferListings();
  }, []);

  return (
    <div>
      {/* HERO SECTION */}
      <div className="home-container1">
        {/* Left Text */}
        <div className="home-container">
          <h1 className="home-heading">
            Your Next Address <span className="home-heading-light">Starts</span>
            <br />
            With Us
          </h1>

          <p className="home-description">
            NasEstate is a trusted real estate platform helping you buy, sell,
            or rent with confidence. Discover properties that match your
            lifestyle and budget.
          </p>

          <Link to="/search" className="home-link">
            Lets get started →
          </Link>
        </div>

        {/* Right Image */}
        <div className="home-container2"></div>
      </div>

      {/* SWIPER (Optional – Offers) */}
      {/* {offerListings && offerListings.length > 0 && (
        <Swiper navigation modules={[Navigation]} className="home-swiper">
          {offerListings.map((listing) => (
            <SwiperSlide key={listing._id}>
              <div
                className="listing-slide"
                style={{
                  backgroundImage: `url(http://localhost:3000${listing.imageUrls[0]})`,
                }}
              ></div>
            </SwiperSlide>
          ))}
        </Swiper>
      )} */}

      {/* LISTINGS SECTION */}
      <div className="home-listings-container">
        {offerListings.length > 0 && (
          <div className="listing-section">
            <div className="listing-header">
              <h2 className="listing-title">Recent Offers</h2>
              <Link className="listing-link" to="/search?offer=true">
                Show more 
              </Link>
            </div>
            <div className="listing-grid">
              {offerListings.map((listing) => (
                <ListingItem key={listing._id} listing={listing} />
              ))}
            </div>
          </div>
        )}

        {rentListings.length > 0 && (
          <div className="listing-section">
            <div className="listing-header">
              <h2 className="listing-title">Places for Rent</h2>
              <Link className="listing-link" to="/search?type=rent">
                Show more
              </Link>
            </div>
            <div className="listing-grid">
              {rentListings.map((listing) => (
                <ListingItem key={listing._id} listing={listing} />
              ))}
            </div>
          </div>
        )}

        {saleListings.length > 0 && (
          <div className="listing-section">
            <div className="listing-header">
              <h2 className="listing-title">Places for Sale</h2>
              <Link className="listing-link" to="/search?type=sale">
                Show more
              </Link>
            </div>
            <div className="listing-grid">
              {saleListings.map((listing) => (
                <ListingItem key={listing._id} listing={listing} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
