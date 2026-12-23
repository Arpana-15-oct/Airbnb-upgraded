import express from "express"
import isAuth from "../middleware/isAuth.js"
import { cancelBooking, createBooking, listingBookedDates, myBookings } from "../controllers/booking.controller.js"
let bookingRouter=express.Router()
bookingRouter.post("/create/:id",isAuth,createBooking)
bookingRouter.delete("/delete/:id",isAuth,cancelBooking)
bookingRouter.get("/dates/:id",listingBookedDates)
bookingRouter.get("/mine",isAuth,myBookings)

export default bookingRouter
