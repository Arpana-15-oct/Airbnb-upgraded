import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { bookingDataContext } from "../context/BookingContext";
import { authDataContext } from "../context/AuthContext";
import { userDataContext } from "../context/UserContext";
import { listingDataContext } from "../context/Listingcontext";
import Star from "../Component/Star";

const DAY = 24 * 60 * 60 * 1000;
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "-";
const money = (n) => `Rs ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

function Booked() {
  let { bookingData } = useContext(bookingDataContext);
  let { serverUrl } = useContext(authDataContext);
  let { getCurrentUser } = useContext(userDataContext);
  let { getListing, cardDetails } = useContext(listingDataContext);
  let [star, setStar] = useState(null);
  let [comment, setComment] = useState("");
  let [rating, setRating] = useState(false);
  let navigate = useNavigate();

  const handleRating = async (id) => {
    setRating(true);
    try {
      await axios.post(
        serverUrl + `/api/listing/ratings/${id}`,
        { ratings: star, comment: comment.trim() },
        { withCredentials: true }
      );
      await getListing();
      await getCurrentUser();
      toast.success("Thanks for your review!");
      navigate("/");
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message || "Could not submit review");
    }
    setRating(false);
  };

  // price breakdown (same rules as the server: per month = 30 days rounded up)
  const days =
    bookingData?.CheckIn && bookingData?.CheckOut
      ? Math.round((new Date(bookingData.CheckOut) - new Date(bookingData.CheckIn)) / DAY)
      : 0;
  const rentType = cardDetails?.rentType || "night";
  const units = rentType === "month" ? Math.ceil(days / 30) : days;
  const base = (cardDetails?.rent || 0) * units;
  const unitWord = `${rentType}${units === 1 ? "" : "s"}`;

  const Row = ({ label, value, bold }) => (
    <div className={`flex justify-between gap-6 ${bold ? "text-lg font-bold text-gray-900" : "text-base text-gray-600"}`}>
      <span>{label}</span>
      <span className={bold ? "" : "text-gray-900"}>{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-stretch">
        {/* Receipt card */}
        <div className="bg-white rounded-3xl shadow-lg p-8 md:p-10 flex flex-col gap-6">
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="w-20 h-20 rounded-full bg-green-700 flex items-center justify-center">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Booking confirmed</h1>
            <p className="text-gray-500">A confirmation was saved to My Bookings</p>
          </div>

          <div className="flex items-center gap-4 bg-gray-50 rounded-2xl p-3">
            {cardDetails?.image1 && (
              <img src={cardDetails.image1} alt="" className="w-28 h-24 rounded-xl object-cover flex-none" />
            )}
            <div className="min-w-0">
              <div className="text-lg font-bold text-gray-900 break-words">{cardDetails?.title || "Your booking"}</div>
              <div className="text-gray-500">
                {[cardDetails?.city, cardDetails?.landmark].filter(Boolean).join(", ")}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="border border-gray-200 rounded-2xl px-4 py-3">
              <div className="text-xs font-semibold tracking-wide text-gray-500">CHECK-IN</div>
              <div className="text-lg font-semibold text-gray-900">{fmtDate(bookingData?.CheckIn)}</div>
            </div>
            <div className="border border-gray-200 rounded-2xl px-4 py-3">
              <div className="text-xs font-semibold tracking-wide text-gray-500">CHECK-OUT</div>
              <div className="text-lg font-semibold text-gray-900">{fmtDate(bookingData?.CheckOut)}</div>
            </div>
          </div>

          <div className="border-t border-dashed border-gray-300 pt-5 flex flex-col gap-3">
            {units > 0 && (
              <>
                <Row label={`${money(cardDetails?.rent)} x ${units} ${unitWord}`} value={money(base)} />
                <Row label="Service fee" value={money(base * 0.07)} />
                <Row label="Taxes" value={money(base * 0.07)} />
              </>
            )}
            <Row label="Total" value={money(bookingData?.totalRent)} bold />
          </div>

          <div className="border-t border-dashed border-gray-300 pt-5 flex flex-col gap-3">
            <Row label="Booking ID" value={<span className="break-all text-right">{bookingData?._id}</span>} />
            <Row label="Owner" value={<span className="break-all text-right">{bookingData?.host?.email || "-"}</span>} />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-auto">
            <button
              className="flex-1 py-3.5 text-lg bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl"
              onClick={() => navigate("/mybooking")}
            >
              View my bookings
            </button>
            <button
              className="flex-1 py-3.5 text-lg border border-gray-300 hover:bg-gray-50 text-gray-900 font-semibold rounded-xl"
              onClick={() => navigate("/")}
            >
              Back to home
            </button>
          </div>
        </div>

        {/* Rating card */}
        <div className="bg-white rounded-3xl shadow-lg p-8 flex flex-col gap-4 lg:self-start">
          <div>
            <div className="text-xl font-bold text-gray-900">Rate this stay</div>
            <p className="text-sm text-gray-500 mt-1">Your review helps other guests choose.</p>
          </div>
          <div className="flex items-center gap-3">
            <Star onRate={setStar} />
            <span className="text-sm text-gray-500">{star || 0} out of 5</span>
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            placeholder="Write a review (optional)"
            rows={3}
            className="w-full h-24 border border-gray-300 rounded-xl p-3 text-base resize-none focus:outline-none focus:ring-2 focus:ring-red-400"
          />
          <div className="text-xs text-gray-400 text-right -mt-2">{comment.length}/1000</div>
          <button
            className="py-3.5 text-lg bg-red-500 hover:bg-red-600 text-white font-semibold rounded-xl disabled:opacity-50"
            disabled={!star || rating || !cardDetails}
            onClick={() => cardDetails && handleRating(cardDetails._id)}
          >
            {rating ? "Submitting..." : "Submit review"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Booked;