import User from '../models/usermodel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { errorHandler } from '../utils/error.js';

// === SIGN UP ===
export const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return next(errorHandler(400, 'All fields are required'));
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(errorHandler(400, 'Email already registered'));
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully!',
    });
  } catch (error) {
    next(error);
  }
};

// === SIGN IN ===
export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const validUser = await User.findOne({ email });
    if (!validUser) return next(errorHandler(404, "User not found"));

    const validPassword = bcrypt.compareSync(password, validUser.password);
    if (!validPassword) return next(errorHandler(401, "Invalid credentials!"));

    // Generate JWT token
    const token = jwt.sign(
      { id: validUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Remove password before sending user data
    const { password: pass, ...rest } = validUser._doc;

    // Send cookie + JSON response
    res
      .cookie("access_token", token, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,   // change to true in production with HTTPS
      })
      .status(200)
      .json({
        success: true,
        message: "Signed in successfully",
        user: rest,
        token: token   // <-- Token now successfully returned!
      });

  } catch (error) {
    next(error);
  }
};


// === GOOGLE SIGN-IN ===
export const google = async (req, res, next) => {
  try {
    const { email, name, photo } = req.body;

    if (!email) return next(errorHandler(400, 'Google account data invalid'));

    let user = await User.findOne({ email });

    // If user doesn’t exist, create it
    if (!user) {
      const randomPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = bcrypt.hashSync(randomPassword, 10);

      user = new User({
        username:
          name.toLowerCase().replace(/\s+/g, '') +
          Math.floor(Math.random() * 10000),
        email,
        password: hashedPassword,
        avatar: photo,
      });

      await user.save();
    }

    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });
    const { password, ...rest } = user._doc;

    // Send token cookie
    res
      .cookie('access_token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: false, // true if you're using HTTPS
      })
      .status(200)
      .json({
        success: true,
        message: 'Google sign-in successful',
        user: rest,
      });
  } catch (error) {
    next(error);
  }
};

// controllers/auth.controller.js
export const signOut = async (req, res, next) => {
  try {
    res.clearCookie("access_token"); // FIXED
    res.status(200).json({
      success: true,
      message: "User has been logged out",
    });
  } catch (error) {
    next(error);
  }
};

