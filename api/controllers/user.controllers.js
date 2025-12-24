// controllers/user.controller.js

import User from "../models/usermodel.js";
import Listing from "../models/listing.model.js";
import bcryptjs from "bcryptjs";
import { errorHandler } from "../utils/error.js";

// ===============================
// Update User
// ===============================
export const updateUser = async (req, res) => {
  try {
    // Only owner can update
    if (req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this account",
      });
    }

    const updateData = {
      username: req.body.username,
      email: req.body.email,
    };

    // Hash password only if provided
    if (req.body.password) {
      updateData.password = bcryptjs.hashSync(req.body.password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );

    const userData = updatedUser._doc;
    delete userData.password;

    res.status(200).json(userData);

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ===============================
// Delete User
// ===============================
export const deleteUser = async (req, res) => {
  try {
    // Only owner can delete
    if (req.user.id !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to delete this account",
      });
    }

    await User.findByIdAndDelete(req.params.id);

    // Clear cookie
    res.clearCookie("access_token");

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ===============================
// Get User Listings
// ===============================
export const getUserListings = async (req, res, next) => {
  try {
    // User MUST be owner to view listings
    if (req.user.id !== req.params.id) {
      return next(errorHandler(401, "You can only view your own listings!"));
    }

    const listings = await Listing.find({ userRef: req.params.id });

    return res.status(200).json(listings);

  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) =>
{ try {
  const user  = await User.findById(req.params.id);

  if (!user) return next (errorHandler(404, "User nt found!"));

  const {password: pass, ...rest} = user._doc;

  res.status(200).json (rest);
} catch (error) {
  next(error)
}
};
