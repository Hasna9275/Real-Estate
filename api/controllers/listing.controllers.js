import Listing from "../models/listing.model.js";
import mongoose from "mongoose";
import { errorHandler } from "../utils/error.js";
import { start } from "repl";

// --- EXISTING CONTROLLERS (For reference) ---

export const createListing = async (req, res, next) => {
  try {
    console.log("REQ BODY:", req.body);
    console.log("REQ FILES:", req.files);
    if (!req.user || !req.user.id) {
      return next(errorHandler(401, "Unauthorized"));
    }
    let imageUrls = [];
    // Assuming Multer.array('image') was used for create
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map(file => `/uploads/${file.filename}`);
    }
    if (!req.body || Object.keys(req.body).length === 0) {
      return next(errorHandler(400, "No form data received. Check your frontend FormData."));
    }
    const listing = await Listing.create(
      {
        name: req.body.name,
        description: req.body.description,
        address: req.body.address,
        type: req.body.type,
        regularPrice: req.body.regularPrice,
        discountPrice: req.body.discountPrice,
        bathrooms: req.body.bathrooms,
        bedrooms: req.body.bedrooms,
        parking: req.body.parking,
        furnished: req.body.furnished,
        offer: req.body.offer,
        imageUrls,
        userRef: req.user.id
      });
    res.status(201).json({ success: true, message: "Listing created successfully", listing });
  } catch (error) {
    console.error("Create Listing Error:", error);
    next(error);
  }
}

export const deleteListing = async (req, res, next) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    return next(errorHandler(404, 'Listing not found'));
  }
  if (req.user.id !== listing.userRef) {
    return next(errorHandler(401, 'You can only delete your own listings'));
  }
  try {
    await Listing.findByIdAndDelete(req.params.id);
    return res.status(200).json('Listing has been deleted!');
  } catch (error) {
    next(error);
  }
};

export const getListing = async (req, res, next) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return next(errorHandler(404, 'Listing not found!'));
    }
    res.status(200).json(listing);
  }
  catch (error) {
    next(error);
  }
};

// --- UPDATED CONTROLLER ---

export const updateListing = async (req, res, next) => {
  try {
    const listingId = req.params.id;

    // 1️⃣ Find listing
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return next(errorHandler(404, "Listing not found"));
    }

    // 2️⃣ Ownership check
    if (req.user.id !== listing.userRef.toString()) {
      return next(errorHandler(401, "You can only update your own listing"));
    }

    // 3️⃣ Handle existing image URLs
    const keptImageUrls = Array.isArray(req.body.existingImageUrls)
      ? req.body.existingImageUrls
      : req.body.existingImageUrls
      ? [req.body.existingImageUrls]
      : [];

    // 4️⃣ Handle newly uploaded images
    let newUploadedUrls = [];
    if (req.files?.newImages?.length) {
      newUploadedUrls = req.files.newImages.map(
        (file) => `/uploads/${file.filename}`
      );
    }

    const finalImageUrls = [...keptImageUrls, ...newUploadedUrls];

    // 5️⃣ Build update object safely
    const updateFields = {
      ...req.body,
      imageUrls: finalImageUrls,

      // Booleans (FormData sends strings)
      parking: req.body.parking === "true",
      furnished: req.body.furnished === "true",
      offer: req.body.offer === "true",
    };

    // 6️⃣ Safe number parsing (NO NaN)
    if (req.body.bedrooms !== undefined && req.body.bedrooms !== "") {
      updateFields.bedrooms = Number(req.body.bedrooms);
    }

    if (req.body.bathrooms !== undefined && req.body.bathrooms !== "") {
      updateFields.bathrooms = Number(req.body.bathrooms);
    }

    if (req.body.regularPrice !== undefined && req.body.regularPrice !== "") {
      updateFields.regularPrice = Number(req.body.regularPrice);
    }

    if (req.body.discountPrice !== undefined && req.body.discountPrice !== "") {
      updateFields.discountPrice = Number(req.body.discountPrice);
    }

    // 7️⃣ Remove fields that must never be updated
    delete updateFields.userRef;
    delete updateFields._id;

    // 8️⃣ Update listing
    const updatedListing = await Listing.findByIdAndUpdate(
      listingId,
      updateFields,
      { new: true, runValidators: true }
    );

    // 9️⃣ Success response
    res.status(200).json({
      success: true,
      message: "Listing updated successfully",
      listing: updatedListing,
    });
  } catch (error) {
    console.error("Update Listing Error:", error);
    next(error);
  }
};


export const getListings = async (req, res, next) => {

  try {

    const limit = parseInt(req.query.limit) || 9;
    const startIndex = parseInt(req.query.startIndex) || 0;

    let offer = req.query.offer;
    if (offer === undefined || offer === 'false') {
      offer = { $in: [false, true] };

    }

    let furnished = req.query.furnished;
    if (furnished === undefined || furnished === 'false') {
      furnished = { $in: [false, true] };
    }

    let parking = req.query.parking;
    if (parking === undefined || parking === 'false') {
      parking = { $in: [false, true] };
    }

    let type = req.query.type;
    if (type === undefined || type === 'all') {
      type = { $in: ['sale', 'rent'] };
    }

    const searchTerm = req.query.searchTerm || '';
    const sort = req.query.sort || 'createdAt';
    const order = req.query.order || 'desc';

    const listings = await Listing.find ({
      name: {$regex: searchTerm, $options: 'i'},
      offer,
      furnished,
      parking,
      type,
    })
      .sort(
      {[sort] : order})
      .limit(limit)
      .skip(startIndex);

    return res.status(200).json(listings);
  } catch (error) {
    next(error);
  }

}