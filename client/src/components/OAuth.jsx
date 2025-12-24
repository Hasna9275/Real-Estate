import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { signInSuccess } from '../redux/user/userSlice.js';
import { jwtDecode } from 'jwt-decode';

export default function OAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;

    script.onload = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id:
            '425827470405-rsjdqf9j9il5nn1p3p170md33vijpv1l.apps.googleusercontent.com',
          callback: handleGoogleResponse,
        });

        window.google.accounts.id.renderButton(
          document.getElementById('googleSignInDiv'),
          { theme: 'outline', size: 'large' }
        );
      }
    };

    document.body.appendChild(script);
    return () => document.body.removeChild(script); // cleanup
  }, []);

  const handleGoogleResponse = async (response) => {
    try {
      console.log('Google credential received:', response.credential);
      const userData = jwtDecode(response.credential); // ✅ correct name
      console.log('Decoded user info:', userData);

      if (!userData?.email) {
        console.error('Invalid Google user data');
        return;
      }

      const res = await fetch('http://localhost:3000/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userData.name,
          email: userData.email,
          photo: userData.picture,
        }),
        credentials: 'include',
      });

      const data = await res.json();
      if (!res.ok || data.success === false) {
        console.error(data.message || 'Google login failed');
        return;
      }

      dispatch(signInSuccess(data.user));
      navigate('/');
    } catch (err) {
      console.error('Google Sign-In Error:', err);
    }
  };

  return (
    <div className="flex justify-center mt-4">
      <div id="googleSignInDiv"></div>
    </div>
  );
}
