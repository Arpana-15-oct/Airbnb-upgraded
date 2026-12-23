import express from "express";
import dotenv from "dotenv";
import connectdb from "./config/db.js";
import authRouter from "./routes/auth.route.js";
import cookieParser from "cookie-parser";
dotenv.config();
import cors from "cors"
import userRouter from "./routes/user.route.js";
import listingRouter from "./routes/listing.routes.js";
import bookingRouter from "./routes/booking.routes.js";
let port = process.env.PORT || 5000

let app = express();
app.use(express.json())
app.use(cookieParser())
app.use(cors({
  origin:process.env.CLIENT_URL || "http://localhost:5173",
  credentials:true
}))
app.use("/api/auth",authRouter)
app.use("/api/user",userRouter)
app.use("/api/listing",listingRouter)
app.use("/api/booking",bookingRouter)
// central error handler (e.g. multer errors)
app.use((err, req, res, next) => {
  res.status(400).json({ message: err.message || "Something went wrong" })
})
app.listen(port, () => {
  connectdb()
  console.log("server started");
});
