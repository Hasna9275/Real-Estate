import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../assets/contact.css";

export default function Contact({ listing }) {
  const [landlord, setLandlord] = useState(null);
  const [message, setMessage] = useState("");

  const onChange = (e) => {
    setMessage(e.target.value);
  };

  useEffect(() => {
    const fetchLandlord = async () => {
      try {
        const res = await fetch(`/api/user/${listing.userRef}`);
        const data = await res.json();
        setLandlord(data);
      } catch (error) {
        console.log(error);
      }
    };

    fetchLandlord();
  }, [listing.userRef]);

  return (
    <div className="contact-wrapper">
      {landlord && (
        <div className="contact-container">
          <p className="contact-text">
            Contact{" "}
            <span className="contact-username">
              {landlord.username}
            </span>{" "}
            for{" "}
            <span className="contact-listing">
              {listing.name.toLowerCase()}
            </span>
          </p>

          <textarea
            name="message"
            id="message"
            rows="2"
            value={message}
            onChange={onChange}
            placeholder="Enter your message here..."
            className="contact-textarea"
          ></textarea>

          <Link
            to={`mailto:${landlord.email}?subject=Regarding ${listing.name}&body=${message}`}
            className="contact-button"
          >
            Send Message
          </Link>
        </div>
      )}
    </div>
  );
}
