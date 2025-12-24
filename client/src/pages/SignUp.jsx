import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OAuth from '../components/OAuth';
import  "../assets/SignUp.css";

export default function SignUp() {
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const res = await fetch('http://localhost:3000/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        setLoading(false);
        setError(data.message || 'Something went wrong');
        return;
      }

      setLoading(false);
      navigate('/sign-in');
    } catch (error) {
      setLoading(false);
      setError(error.message);
    }
  };

  return (
    <div className="signup-container">
      <h1 className="signup-title">Sign-Up</h1>

      <form onSubmit={handleSubmit} className="signup-form">
        <input
          type="text"
          placeholder="username"
          id="username"
          className="signup-input"
          onChange={handleChange}
        />
        <input
          type="email"
          placeholder="email"
          id="email"
          className="signup-input"
          onChange={handleChange}
        />
        <input
          type="password"
          placeholder="password"
          id="password"
          className="signup-input"
          onChange={handleChange}
        />

        <button
          disabled={loading}
          className="signup-button"
        >
          {loading ? 'Loading...' : 'Sign Up'}
        </button>

        <OAuth />
      </form>

      <div className="signup-footer">
        <p>Have an account?</p>
        <Link to="/sign-in" className="signin-link">
          Sign in
        </Link>
      </div>

      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
