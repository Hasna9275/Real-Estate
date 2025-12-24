import { FaSearch } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { useState, useEffect } from "react";
import "../assets/header.css";

export default function Header() {
  const { currentUser } = useSelector((state) => state.user);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams(location.search);
    urlParams.set("searchTerm", searchTerm);
    navigate(`/search?${urlParams.toString()}`);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get("searchTerm");
    if (searchTermFromUrl) {
      setSearchTerm(searchTermFromUrl);
    }
  }, [location.search]);

  const firstLetter = currentUser?.username
    ? currentUser.username.charAt(0).toUpperCase()
    : "";

  return (
    <header className="header">
      <div className="header-container">

        {/* Logo */}
        <Link to="/" className="logo">
          <span className="logo-light">Nas</span>
          <span className="logo-dark">Estate</span>
        </Link>

        {/* Search */}

        <form onSubmit={handleSubmit} >
          <div className="search-form">
            <div>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div>
              <button type="submit" className="search-button">
                <FaSearch className="search-icon" />
              </button>
            </div>
          </div>
        </form>


        {/* Nav */}
        <ul className="nav-links">
          <li className="nav-item">
            <Link to="/">Home</Link>
          </li>

          <li className="nav-item">
            <Link to="/about">About</Link>
          </li>

          {/* Profile */}
          <li className="profile">
            <Link to="/profile">
              {currentUser ? (
                currentUser.avatar ? (
                  <img
                    src={currentUser.avatar}
                    alt="profile"
                    className="avatar"
                  />
                ) : (
                  <div className="avatar-letter">{firstLetter}</div>
                )
              ) : (
                <span className="sign-in">Sign In</span>
              )}
            </Link>
          </li>
        </ul>

      </div>
    </header>
  );
}
