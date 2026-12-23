import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { FaStar, FaHeart, FaRegHeart } from "react-icons/fa";
import axios from "axios";
import { authDataContext } from "../context/AuthContext";
import { toast } from "react-toastify";
import { GiConfirmed } from "react-icons/gi";
import { FcCancel } from "react-icons/fc";

import { userDataContext } from "../context/UserContext";
import { listingDataContext } from "../context/Listingcontext";
import { bookingDataContext } from "../context/BookingContext";
 
function Card({
  title,
  landmark,
  image1,
  image2,
  image3,
  rent,
  rentType,
  city,
  id,
  ratings,
  isBooked,
  host,
}) {
  const navigate = useNavigate();
  const { userData, getCurrentUser } = useContext(userDataContext);
  const { serverUrl } = useContext(authDataContext);
  const wishlisted = userData?.wishlist?.includes(id);
  // booking info is private: only the guest who booked it and the host of the listing see it
  const bookedByMe = !!userData?.booking?.some((b) => (b?._id || b) === id);
  const isHost = !!userData && host === userData._id;

  const toggleWishlist = async (e) => {
    e.stopPropagation();
    if (!userData) return navigate("/login");
    try {
      await axios.post(`${serverUrl}/api/user/wishlist/${id}`, {}, { withCredentials: true });
      await getCurrentUser();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update wishlist");
    }
  };
  const { handleViewCard } = useContext(listingDataContext);
  const { cancelBooking } = useContext(bookingDataContext);

  const [popUp, setPopUp] = useState(false);

  const handleClick = () => {
    if (userData) {
      handleViewCard(id);
    } else {
      navigate("/login");
    }
  };

  const handleCancelBooking = (e) => {
    e.stopPropagation(); // prevent triggering handleClick
    setPopUp(true);
  };

  const confirmCancel = (e) => {
    e.stopPropagation();
    cancelBooking(id);
    setPopUp(false);
  };

  const closePopUp = (e) => {
    e.stopPropagation();
    setPopUp(false);
  };

  const images = [image1, image2, image3].filter(Boolean);
  const [idx, setIdx] = useState(0);
  const go = (dir) => (e) => {
    e.stopPropagation();
    setIdx((i) => (i + dir + images.length) % images.length);
  };

  return (
    <div
      className="group w-full max-w-[330px] flex flex-col rounded-2xl cursor-pointer relative z-[10] bg-white hover:shadow-xl transition-all duration-300 p-3"
      onClick={handleClick}
    >
      {/* Wishlist */}
      <div
        className="absolute left-6 top-6 z-[20] bg-white/90 rounded-full p-2 shadow hover:scale-110 transition"
        onClick={toggleWishlist}
        title={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {wishlisted ? <FaHeart className="text-red-500" /> : <FaRegHeart className="text-gray-700" />}
      </div>

      {/* Booked Label */}
      {isBooked && (bookedByMe || isHost) && (
        <div className="text-green-700 text-sm font-medium bg-white/95 rounded-full shadow absolute flex items-center gap-1 right-6 top-6 z-[20] px-3 py-1">
          <GiConfirmed className="w-[16px] h-[16px]" />
          {bookedByMe ? "Booked by you" : "Has bookings"}
        </div>
      )}

      {/* Cancel Booking Button (only host) */}
      {isBooked && isHost && (
        <div
          className="text-red-600 text-sm bg-white/95 rounded-full shadow absolute flex items-center gap-1 right-6 top-[56px] z-[20] px-3 py-1 hover:bg-red-50"
          onClick={handleCancelBooking}
        >
          <FcCancel className="w-[16px] h-[16px]" />
          Cancel Booking
        </div>
      )}

      {/* Cancel Confirmation Popup */}
      {popUp && (
        <div
          className="w-[290px] bg-white absolute top-[110px] left-[20px] rounded-xl shadow-2xl z-[30] flex flex-col p-4 gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-[#2e2d2d] text-[17px] font-semibold text-center">Cancel this booking?</div>
          <div className="flex items-center justify-center gap-3">
            <button className="px-5 py-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition" onClick={confirmCancel}>
              Yes
            </button>
            <button className="px-5 py-1.5 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition" onClick={closePopUp}>
              No
            </button>
          </div>
        </div>
      )}

      {/* Image carousel */}
      <div className="relative w-full aspect-[4/3] bg-gray-200 rounded-xl overflow-hidden">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`${title} ${i + 1}`}
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${i === idx ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        {images.length > 1 && (
          <>
            <button onClick={go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 shadow opacity-0 group-hover:opacity-100 transition">‹</button>
            <button onClick={go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 shadow opacity-0 group-hover:opacity-100 transition">›</button>
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1">
              {images.map((_, i) => (
                <span key={i} className={`w-1.5 h-1.5 rounded-full ${i === idx ? "bg-white" : "bg-white/50"}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Info Section */}
      <div className="w-full pt-3 pb-1 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[#222] font-semibold text-[16px]">
            {landmark}, {city}
          </span>
          <span className="flex items-center gap-1 text-sm shrink-0">
            <FaStar className="text-[#eb6262]" />
            {ratings ? Number(ratings).toFixed(1) : "New"}
          </span>
        </div>
        <span className="truncate text-[14px] text-gray-500">{title}</span>
        <span className="text-[15px] text-[#222]">
          <span className="font-semibold">Rs {rent}</span> <span className="text-gray-500">/ {rentType || "night"}</span>
        </span>
      </div>
    </div>
  );
}

export default Card;