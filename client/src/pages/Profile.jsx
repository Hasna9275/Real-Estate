import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  updateUserStart,
  updateUserFailure,
  updateUserSuccess,
  deleteUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  signOutUserStart,
  signOutUserSuccess,
  signOutUserFailure,
} from "../redux/user/userSlice";
import { Link } from "react-router-dom";
import "../assets/profile.css";

export default function Profile() {
  const { currentUser, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({});
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [showListingsError, setShowListingsError] = useState(false);
  const [userListings, setUserListing] = useState([]);

  const API_URL = "http://localhost:3000";

  const firstLetter = currentUser?.username
    ? currentUser.username.charAt(0).toUpperCase()
    : "U";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(updateUserStart());
    setUpdateSuccess(false);

    try {
      const res = await fetch(`${API_URL}/api/user/update/${currentUser._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        dispatch(updateUserFailure(data.message));
        return;
      }

      dispatch(updateUserSuccess(data));
      setUpdateSuccess(true);
    } catch (err) {
      dispatch(updateUserFailure(err.message));
    }
  };

  const handleDeleteUser = async () => {
    dispatch(deleteUserStart());
    try {
      const res = await fetch(
        `${API_URL}/api/user/delete/${currentUser._id}`,
        { method: "DELETE", credentials: "include" }
      );

      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(deleteUserFailure(data.message));
        return;
      }
      dispatch(deleteUserSuccess());
    } catch (error) {
      dispatch(deleteUserFailure(error.message));
    }
  };

  const handleSignOut = async () => {
    dispatch(signOutUserStart());
    try {
      const res = await fetch(`${API_URL}/api/auth/signOut`, {
        method: "GET",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        dispatch(signOutUserFailure(data.message));
        return;
      }
      dispatch(signOutUserSuccess());
    } catch (error) {
      dispatch(signOutUserFailure(error.message));
    }
  };

  const handleShowListings = async () => {
    try {
      setShowListingsError(false);
      const res = await fetch(`/api/user/listings/${currentUser._id}`, {
        credentials: "include",
      });

      const data = await res.json();
      if (data.success === false) {
        setShowListingsError(true);
        return;
      }
      setUserListing(data);
    } catch {
      setShowListingsError(true);
    }
  };

  const handleListingDelete = async (listingId) => {
    try {
      const res = await fetch(`/api/listing/delete/${listingId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (data.success === false) return;

      setUserListing((prev) =>
        prev.filter((listing) => listing._id !== listingId)
      );
    } catch (error) {
      console.log(error.message);
    }
  };

  return (
    <div className="profile-page">
      <h1 className="profile-title">Profile</h1>

      <form onSubmit={handleSubmit} className="profile-form">
        <div className="avatar-wrapper">
          {!currentUser?.avatar && (
            <div className="avatar-circle">{firstLetter}</div>
          )}
        </div>

        <input
          type="text"
          id="username"
          defaultValue={currentUser?.username}
          placeholder="Username"
          className="profile-input"
          onChange={handleChange}
        />

        <input
          type="email"
          id="email"
          defaultValue={currentUser?.email}
          placeholder="Email"
          className="profile-input"
          onChange={handleChange}
        />

        <input
          type="password"
          id="password"
          placeholder="Password"
          className="profile-input"
          onChange={handleChange}
        />

        <button type="submit" className="profile-btn">
          Update
        </button>

        <Link to="/create-listing" className="create-btn">
          Create Listing
        </Link>
      </form>

      <div className="profile-actions">
        <span onClick={handleDeleteUser} className="danger-text">
          Delete account
        </span>
        <span onClick={handleSignOut} className="danger-text">
          Sign out
        </span>
      </div>

      <p className="error-text">{error}</p>
      <p className="success-text">
        {updateSuccess && "User updated successfully!"}
      </p>

      <button onClick={handleShowListings} className="show-listings-btn">
        Show Listings
      </button>

      <p className="error-text">
        {showListingsError && "Error showing listings"}
      </p>

      {userListings.length > 0 && (
        <div className="user-listings">
          <h2 className="listings-title">Your Listings</h2>

          {userListings.map((listing) => (
            <div key={listing._id} className="listing-row">
              <Link to={`/listing/${listing._id}`}>
                <img
                  src={`http://localhost:3000${listing.imageUrls[0]}`}
                  alt="listing"
                  className="listing-thumb"
                />
              </Link>

              <Link
                to={`/listing/${listing._id}`}
                className="listing-name"
              >
                {listing.name}
              </Link>

              <div className="listing-actions">
                <button
                  onClick={() => handleListingDelete(listing._id)}
                  className="delete-btn"
                >
                  Delete
                </button>
                <Link to={`/update-listing/${listing._id}`}>
                  <button className="edit-btn">Edit</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
