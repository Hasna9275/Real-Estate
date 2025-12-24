import express from "express";
import { createListing, updateListing, deleteListing, getListing,getListings } from "../controllers/listing.controllers.js";
import { verifyToken } from "../utils/verifyUser.js";
import { upload } from "../utils/multer.js"; // This is your Multer instance
const router = express.Router();

// Route for Creation (uses upload.array for a single file input field)
router.post("/create", verifyToken, upload.array("image", 10), createListing);


router.post(
    '/update/:id', 
    verifyToken, 
    upload.fields([
        { name: 'newImages', maxCount: 6 } 
    ]), 
    updateListing // Now req.body will be populated
); 

router.delete('/delete/:id', verifyToken, deleteListing);
router.get('/get/:id', getListing);
router.get('/get', getListings)


export default router;