import fs from "fs";
import mongoose from "mongoose";
import uploadOnCloudinary from "../config/cloudinary.js";
import Listing from "../model/listing.model.js";
import User from "../model/user.model.js";
import Booking from "../model/booking.model.js";
import Review from "../model/review.model.js";
import { hasOverlap } from "./booking.controller.js";

const CATEGORIES = ["Villa", "Farm House", "Pool House", "Flat", "PG", "Cabins", "Shop", "Rooms"];
const FACILITIES = ["WiFi", "Parking", "Pool", "AC", "Gym", "Laundry", "Security", "Elevator"];

// multer leaves files in ./public; remove whatever is still there (validation errors, failed uploads)
const removeTempFiles = (files) => {
  Object.values(files || {}).flat().forEach((f) => {
    try { if (f?.path && fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch { /* ignore */ }
  });
};
const toArray = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

// Validates + cleans the listing text fields. For updates (partial = true) a field that
// wasn't sent is left out, but a field that was sent can't be empty.
const cleanListingBody = (body, partial = false) => {
  const data = {};
  const text = (key, label, max) => {
    if (body[key] === undefined) {
      if (partial) return null;
      return `${label} is required`;
    }
    const v = String(body[key]).trim();
    if (!v) return `${label} can't be empty`;
    if (v.length > max) return `${label} must be at most ${max} characters`;
    data[key] = v;
    return null;
  };
  const err =
    text("title", "Title", 100) ||
    text("description", "Description", 2000) ||
    text("city", "City", 60) ||
    text("landmark", "Landmark", 80);
  if (err) return { error: err };

  if (body.rent === undefined) {
    if (!partial) return { error: "Rent is required" };
  } else {
    const rent = Number(body.rent);
    if (!Number.isFinite(rent) || rent <= 0) return { error: "Rent must be greater than 0" };
    data.rent = rent;
  }
  if (body.category === undefined || body.category === "") {
    if (!partial) return { error: "Category is required" };
  } else {
    if (!CATEGORIES.includes(body.category)) return { error: "Invalid category" };
    data.category = body.category;
  }
  if (body.facilities !== undefined) {
    data.facilities = [...new Set(toArray(body.facilities))].filter((f) => FACILITIES.includes(f));
  }
  return { data };
};
const uploadImages = async (files, keys) => {
  const urls = await Promise.all(keys.map((k) => (files?.[k] ? uploadOnCloudinary(files[k][0].path) : null)));
  return Object.fromEntries(keys.map((k, i) => [k, urls[i]]));
};

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const addListing = async (req, res) => {
  try {
    const host = req.userId;
    const { data, error } = cleanListingBody(req.body);
    if (error) return res.status(400).json({ message: error });
    if (!req.files?.image1 || !req.files?.image2 || !req.files?.image3) {
      return res.status(400).json({ message: "Please upload all 3 images" });
    }
    const images = await uploadImages(req.files, ["image1", "image2", "image3"]);
    if (!images.image1 || !images.image2 || !images.image3) {
      return res.status(502).json({ message: "Image upload failed. Check CLOUDINARY_CLOUD_NAME / API_KEY / API_SECRET in Backend/.env and restart the server." });
    }

    const listing = await Listing.create({ ...data, ...images, host });
    const user = await User.findByIdAndUpdate(host, { $push: { listing: listing._id } }, { new: true });
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    res.status(201).json(listing);
  } catch (error) {
    return res.status(500).json({ message: `AddListing error ${error}` });
  } finally {
    removeTempFiles(req.files);
  }
};
export const getListing = async (req, res) => {
  try {
    let listing = await Listing.find().sort({ createdAt: -1 });
    return res.status(200).json(listing);
  } catch (error) {
    return res.status(500).json({ message: `getListing error ${error}` });
  }
};
export const findListing = async (req, res) => {
  try {
    let { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "listing not found" });
    }
    let listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ message: "listing not found" });
    }
    return res.status(200).json(listing);
  } catch (error) {
    return res.status(500).json({ message: `findListing error ${error}` });
  }
};
export const updateListing = async (req, res) => {
  try {
    let { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Listing not found" });
    }
    let listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }
    if (listing.host.toString() !== req.userId) {
      return res.status(403).json({ message: "You are not authorized to update this listing" });
    }
    const { data, error } = cleanListingBody(req.body, true);
    if (error) return res.status(400).json({ message: error });

    const sent = ["image1", "image2", "image3"].filter((k) => req.files?.[k]);
    const images = await uploadImages(req.files, sent);
    if (sent.some((k) => !images[k])) {
      return res.status(502).json({ message: "Image upload failed. Check your Cloudinary settings in Backend/.env." });
    }
    const updatedListing = await Listing.findByIdAndUpdate(id, { ...data, ...images }, { new: true });
    return res.status(200).json(updatedListing);
  } catch (error) {
    return res.status(500).json({ message: `UpdateListing ${error}` });
  } finally {
    removeTempFiles(req.files);
  }
};
export const deleteListing=async (req,res) => {
  try {
    let {id}=req.params
    let listing = await Listing.findById(id)
    if(!listing){
      return res.status(404).json({message:"Listing not found"})
    }
    if(listing.host.toString() !== req.userId){
      return res.status(403).json({message:"You are not authorized to delete this listing"})
    }
    const activeBooking = await Booking.exists({listing:id,status:"booked",CheckOut:{$gt:new Date()}})
    if(activeBooking){
      return res.status(400).json({message:"Cannot delete a listing that has active bookings. Cancel them first."})
    }
    await Listing.findByIdAndDelete(id)
    await User.findByIdAndUpdate(listing.host,{$pull:{listing:listing._id}})
    await User.updateMany({},{$pull:{wishlist:listing._id,booking:listing._id}})
    await Review.deleteMany({listing:listing._id})
    return res.status(200).json({message:"Listing deleted"})
  } catch (error) {
     return res.status(500).json({ message: `DeleteListing ${error}` });
  }
}
// Create / update the logged-in user's review. Only guests who booked it can review.
export const ratingListing = async (req, res) => {
  try {
    let { id } = req.params;
    const rating = Number(req.body.ratings ?? req.body.rating);
    const comment = (req.body.comment || "").toString().slice(0, 1000);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }
    let listing = await Listing.findById(id);
    if (!listing) {
      return res.status(404).json({ message: "listing not found" });
    }
    if (listing.host.toString() === req.userId) {
      return res.status(403).json({ message: "You cannot review your own listing" });
    }
    const hasBooked = await Booking.exists({ listing: id, guest: req.userId });
    if (!hasBooked) {
      return res.status(403).json({ message: "Only guests who booked this listing can review it" });
    }
    await Review.findOneAndUpdate(
      { listing: id, user: req.userId },
      { rating, comment },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    const [stats] = await Review.aggregate([
      { $match: { listing: listing._id } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]);
    listing.ratings = Math.round(stats.avg * 10) / 10;
    listing.ratingCount = stats.count;
    await listing.save();
    return res.status(200).json({ ratings: listing.ratings, ratingCount: listing.ratingCount });
  } catch (error) {
    return res.status(500).json({ message: `Rating Error ${error}` });
  }
};

export const getReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.id })
      .populate("user", "name")
      .sort({ createdAt: -1 });
    return res.status(200).json(reviews);
  } catch (error) {
    return res.status(500).json({ message: `getReviews error ${error}` });
  }
};

// GET /api/listing/search?query=&city=&category=&minPrice=&maxPrice=&minRating=&checkIn=&checkOut=&sort=
// every param is optional; with no params it returns all listings
export const search = async (req,res) => {
  try {
    const { query, city, category, minPrice, maxPrice, minRating, checkIn, checkOut, sort } = req.query;
    const filter = {};

    if (query) {
      const rx = { $regex: escapeRegex(query), $options: "i" };
      filter.$or = [{ landmark: rx }, { city: rx }, { title: rx }, { category: rx }];
    }
    if (city) filter.city = { $regex: escapeRegex(city), $options: "i" };
    if (category && category !== "trending") filter.category = category;
    if (minPrice || maxPrice) {
      filter.rent = {};
      if (minPrice) filter.rent.$gte = Number(minPrice);
      if (maxPrice) filter.rent.$lte = Number(maxPrice);
    }
    if (minRating) filter.ratings = { $gte: Number(minRating) };

    const sorts = {
      price_asc: { rent: 1 },
      price_desc: { rent: -1 },
      rating: { ratings: -1 },
      newest: { createdAt: -1 },
    };
    let listings = await Listing.find(filter).sort(sorts[sort] || { createdAt: -1 });

    // availability filter: drop listings that overlap the requested dates
    if (checkIn && checkOut) {
      const inD = new Date(checkIn), outD = new Date(checkOut);
      if (isNaN(inD) || isNaN(outD) || inD >= outD) {
        return res.status(400).json({ message: "Invalid CheckIn/CheckOut date" });
      }
      const free = await Promise.all(listings.map(async (l) => !(await hasOverlap(l._id, inD, outD))));
      listings = listings.filter((_, i) => free[i]);
    }
    return res.status(200).json(listings);
  } catch (error) {
    console.error("Search Error:", error);
     return res.status(500).json({ message: "Internal server error" });
  }
}
