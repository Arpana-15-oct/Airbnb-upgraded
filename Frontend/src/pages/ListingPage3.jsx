import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { listingDataContext } from "../context/Listingcontext";
import StepHeader from "../Component/StepHeader";

const isPreview = (src) => typeof src === "string" && src.startsWith("blob:");

export default function ListingPage3() {
  let navigate = useNavigate();
  let {
    title, description, frontEndImage1, frontEndImage2, frontEndImage3,
    rent, landmark, city, category, facilities, handleAddListing, adding,
  } = useContext(listingDataContext);

  const images = [frontEndImage1, frontEndImage2, frontEndImage3];
  // the form state lives in memory, so a page refresh clears it
  if (!images.every(isPreview) || !title) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StepHeader step={3} label="Review" onBack={() => navigate("/listingpage2")} />
        <div className="max-w-xl mx-auto bg-white border border-gray-200 rounded-2xl p-8 text-center">
          <p className="text-gray-700 mb-4">Your listing details were cleared (for example after a page refresh). Please fill them in again.</p>
          <button className="px-8 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600" onClick={() => navigate("/listingpage1")}>
            Start again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <StepHeader step={3} label="Review & publish" onBack={() => navigate("/listingpage2")} />
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-5 md:p-8">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-4">
          {landmark}, {city}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
          <div className="aspect-[4/3] md:aspect-auto md:row-span-2 rounded-xl overflow-hidden">
            <img src={images[0]} alt="Main" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[4/3] rounded-xl overflow-hidden">
            <img src={images[1]} alt="Second" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[4/3] rounded-xl overflow-hidden">
            <img src={images[2]} alt="Third" className="w-full h-full object-cover" />
          </div>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          <span className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-sm">{category}</span>
        </div>
        <p className="text-gray-700 leading-relaxed mb-5 whitespace-pre-line">{description}</p>

        <div className="mb-5">
          <span className="font-medium text-gray-800">Facilities</span>
          <div className="flex flex-wrap gap-2 mt-2">
            {facilities?.length > 0
              ? facilities.map((f) => <span key={f} className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-700">{f}</span>)
              : <span className="text-gray-500 text-sm">None selected</span>}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-gray-200 pt-5">
          <div className="text-xl font-bold text-gray-900">Rs {rent}<span className="text-gray-500 text-base font-normal"> / night</span></div>
          <button
            className="px-8 py-3 bg-red-500 text-white text-lg font-semibold rounded-lg hover:bg-red-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleAddListing}
            disabled={adding}
          >
            {adding ? "Adding..." : "Add Listing"}
          </button>
        </div>
      </div>
    </div>
  );
}
