import Booking from "../model/booking.model.js"
import Listing from "../model/listing.model.js"
import User from "../model/user.model.js"

const DAY = 24 * 60 * 60 * 1000
const FEE_PERCENT = 7 // Airbnb charge
const TAX_PERCENT = 7

// Keep Listing.isBooked / guest in sync: true while a booking is ongoing or upcoming.
export const syncListingStatus = async (listingId) => {
  const active = await Booking.findOne({
    listing: listingId,
    status: "booked",
    CheckOut: { $gt: new Date() },
  }).sort({ CheckIn: 1 })
  await Listing.findByIdAndUpdate(listingId, {
    isBooked: !!active,
    guest: active ? active.guest : null,
  })
}

// Does any active booking overlap [checkIn, checkOut) for this listing?
export const hasOverlap = (listingId, checkIn, checkOut) =>
  Booking.exists({
    listing: listingId,
    status: "booked",
    CheckIn: { $lt: checkOut },
    CheckOut: { $gt: checkIn },
  })

export const createBooking = async (req, res) => {
  try {
    const { id } = req.params
    const checkIn = new Date(req.body.CheckIn)
    const checkOut = new Date(req.body.CheckOut)

    if (isNaN(checkIn) || isNaN(checkOut) || checkIn >= checkOut) {
      return res.status(400).json({ message: "Invalid CheckIn/CheckOut date" })
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (checkIn < today) {
      return res.status(400).json({ message: "CheckIn date cannot be in the past" })
    }

    const listing = await Listing.findById(id)
    if (!listing) {
      return res.status(404).json({ message: "Listing is not found" })
    }
    if (listing.host.toString() === req.userId) {
      return res.status(400).json({ message: "You cannot book your own listing" })
    }
    if (await hasOverlap(listing._id, checkIn, checkOut)) {
      return res.status(409).json({ message: "Listing is already booked for these dates" })
    }

    // Price is calculated on the server, never trusted from the client
    const nights = Math.round((checkOut - checkIn) / DAY)
    const base = listing.rent * nights
    const totalRent = base + (base * FEE_PERCENT) / 100 + (base * TAX_PERCENT) / 100

    const booking = await Booking.create({
      CheckIn: checkIn,
      CheckOut: checkOut,
      totalRent,
      host: listing.host,
      guest: req.userId,
      listing: listing._id,
    })

    await User.findByIdAndUpdate(req.userId, { $addToSet: { booking: listing._id } })
    await syncListingStatus(listing._id)
    await booking.populate("host", "email")
    return res.status(201).json(booking)
  } catch (error) {
    return res.status(500).json({ message: `Booking Error ${error.message}` })
  }
}

// Booked date ranges of a listing (so the UI can block them)
export const listingBookedDates = async (req, res) => {
  try {
    const bookings = await Booking.find({
      listing: req.params.id,
      status: "booked",
      CheckOut: { $gt: new Date() },
    }).select("CheckIn CheckOut -_id").sort({ CheckIn: 1 })
    return res.status(200).json(bookings)
  } catch (error) {
    return res.status(500).json({ message: `Booked dates error ${error.message}` })
  }
}

// Bookings of the logged-in user (as guest) with dates + amount
export const myBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ guest: req.userId })
      .populate("listing", "title image1 city landmark rent")
      .sort({ createdAt: -1 })
    return res.status(200).json(bookings)
  } catch (error) {
    return res.status(500).json({ message: `My bookings error ${error.message}` })
  }
}

// :id is the listing id (kept for frontend compatibility).
// Only the guest who booked or the host of the listing can cancel.
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params
    const booking = await Booking.findOne({
      listing: id,
      status: "booked",
      CheckOut: { $gt: new Date() },
      $or: [{ guest: req.userId }, { host: req.userId }],
    }).sort({ CheckIn: 1 })

    if (!booking) {
      return res.status(404).json({ message: "Booking not found or you are not allowed to cancel it" })
    }

    booking.status = "cancel"
    await booking.save()

    // remove from guest's list only if they have no other active booking of this listing
    const stillBooked = await Booking.exists({ listing: id, guest: booking.guest, status: "booked" })
    if (!stillBooked) {
      await User.findByIdAndUpdate(booking.guest, { $pull: { booking: id } })
    }
    await syncListingStatus(id)
    return res.status(200).json({ message: "Booking Cancelled" })
  } catch (error) {
    return res.status(500).json({ message: `Cancel booking error ${error.message}` })
  }
}
