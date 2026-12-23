import React, { useEffect, useMemo } from "react";
import { useContext } from "react";
import { FaStar } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { listingDataContext } from "../context/Listingcontext";
import { useState } from "react";
import { RxCross2 } from "react-icons/rx";
import { authDataContext } from "../context/AuthContext";
import axios from "axios";
import { bookingDataContext } from "../context/BookingContext";
import { toast } from "react-toastify";
import { userDataContext } from "../context/UserContext";
import Nav from "../Component/Nav";
import Reviews from "../Component/Reviews";
function ViewCard() {
  let navigate = useNavigate();
  let { cardDetails } = useContext(listingDataContext);
  let [updatePopUP, setUpdatePopUP] = useState(false);
  let [bookingPop, setBookingPop] = useState(false);
  let [imageModal, setImageModal] = useState(false);
  let [currentImageIndex, setCurrentImageIndex] = useState(0);
  let [descriptionPopup, setDescriptionPopup] = useState(false);
  let [title, setTitle] = useState(cardDetails?.title || '');
  let [description, setDescription] = useState(cardDetails?.description || '');
  let [backEndImage1, setBackEndImage1] = useState(null);
  let [backEndImage2, setBackEndImage2] = useState(null);
  let [backEndImage3, setBackEndImage3] = useState(null);
  let [rent, setRent] = useState(cardDetails?.rent || '');
  let [rentType, setRentType] = useState(cardDetails?.rentType || 'night');
  let [landmark, setLandmark] = useState(cardDetails?.landmark || '');
  let [city, setCity] = useState(cardDetails?.city || '');
  let [category, setCategory] = useState(cardDetails?.category || '');
  let [facilities, setFacilities] = useState(cardDetails?.facilities || []);
  let { updating, setUpdating } = useContext(listingDataContext);
  let [deleting, setDeleting] = useState(false);
  let [minDate, setMinDate] = useState("");
  let [bookedDates, setBookedDates] = useState([]);
  let { serverUrl } = useContext(authDataContext);
  let { userData } = useContext(userDataContext);

  const images = [cardDetails.image1, cardDetails.image2, cardDetails.image3];
  // edit form previews: the newly chosen file, else the photo already on the listing
  const preview1 = useMemo(() => (backEndImage1 ? URL.createObjectURL(backEndImage1) : cardDetails.image1), [backEndImage1, cardDetails.image1]);
  const preview2 = useMemo(() => (backEndImage2 ? URL.createObjectURL(backEndImage2) : cardDetails.image2), [backEndImage2, cardDetails.image2]);
  const preview3 = useMemo(() => (backEndImage3 ? URL.createObjectURL(backEndImage3) : cardDetails.image3), [backEndImage3, cardDetails.image3]);

  let{
    CheckIn,setCheckIn,
    CheckOut,setCheckOut,
    total,setTotal,
    night,setNight,
    handleBooking,booking

  }=useContext(bookingDataContext)

  // the booking form state lives in a shared context: clear it when a different listing is opened
  // (and when leaving), so one listing's dates and bill never show up on another
  useEffect(() => {
    setCheckIn("");
    setCheckOut("");
    setTotal(0);
    setNight(0);
    return () => {
      setCheckIn("");
      setCheckOut("");
      setTotal(0);
      setNight(0);
    };
  }, [cardDetails?._id]);

  // how this listing is priced: per night, per day or per month (shops etc.)
  const listingRentType = cardDetails?.rentType || 'night';
  const units = listingRentType === 'month' ? Math.ceil(night / 30) : night;
  const unitWord = `${listingRentType}${units === 1 ? '' : 's'}`;

  useEffect(()=>{
    if(CheckIn && CheckOut){
      let InDate = new Date(CheckIn)
      let OutDate = new Date(CheckOut)
      let n = (OutDate - InDate)/(24*60*60*1000)
      setNight(n)
      let u = listingRentType === 'month' ? Math.ceil(n/30) : n
      let airbnbCharge=((cardDetails.rent*u)*(7/100))
      let tax=((cardDetails.rent*u)*(7/100))

      if(n>0){
        setTotal((cardDetails.rent*u) + airbnbCharge + tax)
      }
      else{
        setTotal(0)
      }
    }
  },[CheckIn,CheckOut,cardDetails.rent,listingRentType])
  useEffect(() => {
    if (!cardDetails?._id) return;
    axios
      .get(`${serverUrl}/api/booking/dates/${cardDetails._id}`)
      .then((r) => setBookedDates(r.data))
      .catch(() => setBookedDates([]));
  }, [cardDetails?._id, bookingPop]);

  const overlapsBooked =
    CheckIn && CheckOut &&
    bookedDates.some((b) => new Date(CheckIn) < new Date(b.CheckOut) && new Date(CheckOut) > new Date(b.CheckIn));

  const handleUpdateListing = async (params) => {
    setUpdating(true);
    try {
      let formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      if (backEndImage1) {
        formData.append("image1", backEndImage1);
      }
      if (backEndImage2) {
        formData.append("image2", backEndImage2);
      }
      if (backEndImage3) {
        formData.append("image3", backEndImage3);
      }
      formData.append("rent", rent);
      formData.append("rentType", rentType);
      formData.append("landmark", landmark);
      formData.append("city", city);
      formData.append("category", category);
      // an empty value tells the server to clear all facilities
      if (facilities.length === 0) formData.append("facilities", "");
      facilities.forEach(facility => formData.append("facilities[]", facility));

      let result = await axios.post(
        serverUrl + `/api/listing/update/${cardDetails._id}`,
        formData,
        {
          withCredentials: true,
        }
      );
      setUpdating(false);
      console.log(result);
      toast.success("Listing Updated")
      navigate("/");
      setTitle("");
      setDescription("");
      setBackEndImage1(null);
      setBackEndImage2(null);
      setBackEndImage3(null);
      setRent("");
      setLandmark("");
  } catch (error) {
    setUpdating(false);
    console.log(error);
    let errorMessage = "An error occurred while updating the listing";
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message;
    }
    toast.error(errorMessage);
  }
  };
  const handleDeleteListing = async (params) => {
    if (!window.confirm("Delete this listing permanently? This can't be undone.")) return;
    setDeleting(true);
    try {
      let result = await axios.delete(
        serverUrl + `/api/listing/delete/${cardDetails._id}`,

        {
          withCredentials: true,
        }
      );
      console.log(result.data);
      navigate("/");
      toast.success("Listing Delete")
      setDeleting(false);
    } catch (error) {
      console.log(error);
      setDeleting(false);
       toast.error(error.response?.data?.message || "Could not delete the listing")
    }
  };
  // only accept images up to 5MB (same limit as the server)
  const pickImage = (setter) => (e) => {
    let file = e.target.files[0];
    if (file && (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024)) {
      toast.error("Please choose an image under 5MB");
      e.target.value = "";
      return;
    }
    setter(file || null);
  };
  const handleImage1 = pickImage(setBackEndImage1);
  const handleImage2 = pickImage(setBackEndImage2);
  const handleImage3 = pickImage(setBackEndImage3);
  useEffect(()=>{
let today=new Date().toISOString().split('T')[0]
setMinDate(today)
  },[])
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Nav
        isViewCard={true}
        onBack={() => navigate("/")}
        onShare={() => console.log("Share")}
        onSave={() => console.log("Save")}
      />

      {/* Title Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {cardDetails.title}
        </h1>
        <p className="text-gray-600 text-lg">
          {cardDetails.category}
        </p>
      </div>

      {/* Image Gallery */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
        <div className="relative">
          {/* Main Image */}
          <div className="aspect-[16/10] md:aspect-[16/9] rounded-2xl overflow-hidden shadow-2xl mb-4 cursor-pointer" onClick={() => { setImageModal(true); setCurrentImageIndex(0); }}>
            <img
              src={images[currentImageIndex]}
              alt="Main"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>

          {/* Thumbnail Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="aspect-square rounded-xl overflow-hidden shadow-lg group cursor-pointer" onClick={() => setCurrentImageIndex(0)}>
              <img
                src={cardDetails.image1}
                alt="Thumbnail 1"
                className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 ${currentImageIndex === 0 ? 'ring-2 ring-red-500' : ''}`}
              />
            </div>
            <div className="aspect-square rounded-xl overflow-hidden shadow-lg group cursor-pointer" onClick={() => setCurrentImageIndex(1)}>
              <img
                src={cardDetails.image2}
                alt="Thumbnail 2"
                className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 ${currentImageIndex === 1 ? 'ring-2 ring-red-500' : ''}`}
              />
            </div>
            <div className="aspect-square rounded-xl overflow-hidden shadow-lg group cursor-pointer" onClick={() => setCurrentImageIndex(2)}>
              <img
                src={cardDetails.image3}
                alt="Thumbnail 3"
                className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-110 ${currentImageIndex === 2 ? 'ring-2 ring-red-500' : ''}`}
              />
            </div>
          </div>
        </div>

        {/* Embedded Feature Callout */}
        <div className="absolute top-6 left-6 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-xl border border-gray-200">
          <ul className="text-sm font-medium text-gray-700 space-y-1">
            <li className="flex items-center">
              <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
              24/7 help/lock support
            </li>
            <li className="flex items-center">
              <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
              Private RO Water
            </li>
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Side: Title and Description */}
          <div className="lg:col-span-2">
            <p className="text-gray-600 mb-4">
              Entire serviced apartment in {cardDetails.city}
            </p>
            <div className="flex items-center space-x-2 mb-6">
              <span className="bg-red-500 text-white px-2 py-1 rounded text-sm">Guest favourite</span>
              <span className="bg-gray-200 text-gray-800 px-2 py-1 rounded text-sm">One of the most loved homes on Airbnb</span>
            </div>
            <div className="border border-gray-300 rounded-lg p-4 cursor-pointer bg-white shadow-sm" onClick={() => setDescriptionPopup(true)}>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">About the space</h3>
              <p className="text-lg text-gray-700 leading-relaxed">
                {cardDetails.description.slice(0, 200) + (cardDetails.description.length > 200 ? '...' : '')}
              </p>
              {cardDetails.description.length > 200 && (
                <span className="text-sm text-gray-500 mt-2 block">Click to read more</span>
              )}
            </div>
            {cardDetails.facilities && cardDetails.facilities.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Facilities</h3>
                <ul className="list-disc list-inside text-gray-700">
                  {cardDetails.facilities.map((facility, index) => (
                    <li key={index}>{facility}</li>
                  ))}
                </ul>
              </div>
            )}
            <Reviews listingId={cardDetails._id} />
          </div>

          {/* Right Side: Pricing Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-lg p-6 sticky top-24">
              <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg mb-4 text-sm">
                Your price is below the 60-day average.
              </div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-2xl font-bold text-gray-900">
                    Rs.{cardDetails.rent}
                  </span>
                  <span className="text-gray-600"> / {listingRentType}</span>
                </div>
              </div>
              {CheckIn && CheckOut && night > 0 && (
                <div className="border rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Check-in</label>
                      <span className="text-sm text-gray-900">{CheckIn}</span>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Check-out</label>
                      <span className="text-sm text-gray-900">{CheckOut}</span>
                    </div>
                  </div>
                </div>
              )}
              {total > 0 && (
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span>Rs.{cardDetails.rent} x {units} {unitWord}</span>
                    <span>Rs.{(cardDetails.rent * units).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Service fee</span>
                    <span>Rs.{((cardDetails.rent * units) * 0.07).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes</span>
                    <span>Rs.{((cardDetails.rent * units) * 0.07).toFixed(2)}</span>
                  </div>
                  <hr />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>Rs.{total.toFixed(2)}</span>
                  </div>
                </div>
              )}
              <div className="space-y-3">
                {cardDetails.host == userData._id ? (
                  <>
                    <button
                      onClick={() => setUpdatePopUP(true)}
                      className="w-full bg-red-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                    >
                      Edit Listing
                    </button>
                    <button
                      onClick={() => setBookingPop(true)}
                      className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                    >
                      Reserve
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setBookingPop(true)}
                    className="w-full bg-red-500 text-white py-3 px-4 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                  >
                    Reserve
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {updatePopUP && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" onClick={() => setUpdatePopUP(false)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              handleUpdateListing();
            }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Edit listing</h2>
              <button type="button" aria-label="Close" className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center" onClick={() => setUpdatePopUP(false)}>
                <RxCross2 className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col md:flex-row gap-6">
              <div className="md:w-[300px] md:shrink-0 flex flex-col gap-3">
                <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Photos</span>
                <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-gray-100">
                  <img src={preview1} alt="Photo 1" className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 bg-white text-gray-900 text-[11px] font-bold px-2 py-0.5 rounded-full shadow">Cover</span>
                  {backEndImage1 && <span className="absolute top-2 right-2 bg-green-600 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">New</span>}
                  <label htmlFor="img1" className="absolute bottom-2 right-2 cursor-pointer bg-gray-900/90 hover:bg-black text-white text-xs font-semibold px-3 py-1.5 rounded-lg">Change</label>
                  <input type="file" id="img1" accept="image/*" className="hidden" onChange={handleImage1} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100">
                  <img src={preview2} alt="Photo 2" className="w-full h-full object-cover" />
                  
                  {backEndImage2 && <span className="absolute top-2 right-2 bg-green-600 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">New</span>}
                  <label htmlFor="img2" className="absolute bottom-2 right-2 cursor-pointer bg-gray-900/90 hover:bg-black text-white text-xs font-semibold px-3 py-1.5 rounded-lg">Change</label>
                  <input type="file" id="img2" accept="image/*" className="hidden" onChange={handleImage2} />
                </div>
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100">
                  <img src={preview3} alt="Photo 3" className="w-full h-full object-cover" />
                  
                  {backEndImage3 && <span className="absolute top-2 right-2 bg-green-600 text-white text-[11px] font-semibold px-2 py-0.5 rounded-full">New</span>}
                  <label htmlFor="img3" className="absolute bottom-2 right-2 cursor-pointer bg-gray-900/90 hover:bg-black text-white text-xs font-semibold px-3 py-1.5 rounded-lg">Change</label>
                  <input type="file" id="img3" accept="image/*" className="hidden" onChange={handleImage3} />
                </div>
                </div>
                <span className="text-xs text-gray-500">JPG or PNG, up to 5MB. Only photos you change are uploaded.</span>
              </div>

              <div className="flex-1 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="title" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Title</label>
                  <input type="text" id="title" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-[15px] text-black bg-white focus:outline-none focus:ring-2 focus:ring-red-400" required placeholder="_bhk house or best title" value={title} onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="des" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Description</label>
                  <textarea id="des" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-[15px] text-black bg-white focus:outline-none focus:ring-2 focus:ring-red-400 h-24 resize-none" required value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="rent" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Rent (Rs / {rentType})</label>
                    <input type="number" id="rent" min="1" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-[15px] text-black bg-white focus:outline-none focus:ring-2 focus:ring-red-400" required value={rent} onChange={(e) => setRent(e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="rentType" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Rent type</label>
                    <select id="rentType" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-[15px] text-black bg-white focus:outline-none focus:ring-2 focus:ring-red-400" value={rentType} onChange={(e) => setRentType(e.target.value)}>
                      <option value="night">Per night</option>
                      <option value="day">Per day</option>
                      <option value="month">Per month</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="city" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">City</label>
                    <input type="text" id="city" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-[15px] text-black bg-white focus:outline-none focus:ring-2 focus:ring-red-400" required placeholder="city,country" value={city} onChange={(e) => setCity(e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="landmark" className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Landmark</label>
                    <input type="text" id="landmark" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-[15px] text-black bg-white focus:outline-none focus:ring-2 focus:ring-red-400" required value={landmark} onChange={(e) => setLandmark(e.target.value)} />
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Category</span>
                  <div className="flex flex-wrap gap-2">
                    {["Villa", "Farm House", "Pool House", "Flat", "PG", "Cabins", "Shop", "Rooms"].map((c) => (
                      <button type="button" key={c} onClick={() => setCategory(c)}
                        className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${category === c ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"}`}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Facilities</span>
                  <div className="flex flex-wrap gap-2">
                    {["WiFi", "Parking", "Pool", "AC", "Gym", "Laundry", "Security", "Elevator"].map((f) => (
                      <button type="button" key={f}
                        onClick={() => setFacilities(facilities.includes(f) ? facilities.filter((x) => x !== f) : [...facilities, f])}
                        className={`px-3.5 py-1.5 rounded-full text-sm border transition-colors ${facilities.includes(f) ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-300 hover:border-gray-500"}`}>
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-200">
              <button type="button" onClick={handleDeleteListing} disabled={deleting}
                className="px-4 py-2.5 rounded-xl border border-red-600 text-red-600 font-semibold hover:bg-red-50 disabled:opacity-50">
                {deleting ? "Deleting..." : "Delete listing"}
              </button>
              <div className="flex gap-3">
                <button type="button" onClick={() => setUpdatePopUP(false)} className="px-5 py-2.5 rounded-xl border border-gray-300 font-semibold text-gray-800 hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={updating} className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 disabled:opacity-50">
                  {updating ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
      {bookingPop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm p-4" onClick={() => setBookingPop(false)}>
          <div className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto overflow-x-hidden bg-white rounded-lg shadow-lg flex flex-col md:flex-row" onClick={(e) => e.stopPropagation()}>
            <button
              aria-label="Close"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-700"
              onClick={() => setBookingPop(false)}
            >
              <RxCross2 className="w-6 h-6" />
            </button>
            <div className="md:w-1/2 min-w-0 p-6 border-b md:border-b-0 md:border-r border-gray-200">
              <h1 className="text-2xl font-semibold text-gray-900 mb-4 border-b border-gray-300 pb-2">
                Confirm & Book
              </h1>
              <form onSubmit={(e) => { e.preventDefault(); }} onClick={(e) => e.stopPropagation()} className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-800">Your Trip</h3>
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <label htmlFor="CheckIn" className="text-lg font-medium text-gray-700 sm:w-24 flex-none">Check-in</label>
                    <input
                      type="date"
                      min={minDate}
                      id="CheckIn"
                      className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white"
                      required
                      onChange={(e) => setCheckIn(e.target.value)}
                      value={CheckIn}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <label htmlFor="CheckOut" className="text-lg font-medium text-gray-700 sm:w-24 flex-none">Check-out</label>
                    <input
                      type="date"
                      min={CheckIn || minDate}
                      id="CheckOut"
                      className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-lg text-gray-900 bg-white"
                      required
                      onChange={(e) => setCheckOut(e.target.value)}
                      value={CheckOut}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                </div>
                {overlapsBooked && (
                  <div className="text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="font-medium text-red-700 mb-1">These dates are already booked:</p>
                    <ul className="text-red-600">
                      {bookedDates
                        .filter((b) => new Date(CheckIn) < new Date(b.CheckOut) && new Date(CheckOut) > new Date(b.CheckIn))
                        .map((b, i) => (
                          <li key={i}>{new Date(b.CheckIn).toLocaleDateString()} – {new Date(b.CheckOut).toLocaleDateString()}</li>
                        ))}
                    </ul>
                    <p className="text-red-600 mt-1">Please choose different dates.</p>
                  </div>
                )}
                <div className="flex justify-center mt-6">
                  <button
                    className="px-6 py-3 bg-red-500 text-white text-lg rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                    onClick={() => handleBooking(cardDetails._id)}
                    disabled={booking || overlapsBooked || !(night > 0)}
                  >
                    {booking ? "Booking...." : "Book Now"}
                  </button>
                </div>
              </form>
            </div>
            <div className="md:w-1/2 min-w-0 p-6 pt-14 md:pt-14">
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex items-start gap-4">
                  <img className="w-20 h-20 rounded-lg object-cover flex-shrink-0" src={cardDetails.image1} alt="" />
                  <div className="flex-1 min-w-0">
                    <h1 className="text-sm text-gray-600 break-words">{[cardDetails.landmark, cardDetails.city].filter(Boolean).join(", ").toUpperCase()}</h1>
                    <h1 className="font-semibold text-gray-900 break-words">{cardDetails.title?.toUpperCase() || ''}</h1>
                    <h1 className="text-gray-700 break-words">{cardDetails.category?.toUpperCase() || ''}</h1>
                    <div className="flex items-center gap-1 mt-1">
                      <FaStar className="text-red-500" />
                      <span className="text-sm text-gray-600">{cardDetails.ratings || 0}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <h1 className="text-xl font-semibold text-gray-900 mb-4">Price Details</h1>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="font-medium">Rs.{cardDetails.rent} x {units} {unitWord}</span>
                    <span>Rs.{(cardDetails.rent * units).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Tax</span>
                    <span>Rs.{((cardDetails.rent * units) * 7 / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-300 pb-2">
                    <span className="font-medium">Airbnb Charges</span>
                    <span>Rs.{((cardDetails.rent * units) * 7 / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total</span>
                    <span>Rs.{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {imageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black backdrop-blur-sm" onClick={() => setImageModal(false)}>
          <div className="relative max-w-4xl w-full max-h-[90vh] overflow-hidden bg-white rounded-lg shadow-lg" onClick={(e) => e.stopPropagation()}>
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 z-10"
              onClick={() => setImageModal(false)}
            >
              <RxCross2 className="w-6 h-6" />
            </button>
            <div className="relative">
              <img
                src={images[currentImageIndex]}
                alt={`Image ${currentImageIndex + 1}`}
                className="w-full h-auto max-h-[80vh] object-contain"
              />
              <button
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm text-gray-800 p-2 rounded-full hover:bg-white transition-colors shadow-lg"
                onClick={() => setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))}
              >
                ‹
              </button>
              <button
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm text-gray-800 p-2 rounded-full hover:bg-white transition-colors shadow-lg"
                onClick={() => setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))}
              >
                ›
              </button>
            </div>
            <div className="p-4 bg-white">
              <div className="flex justify-center space-x-2">
                {images.map((_, index) => (
                  <button
                    key={index}
                    className={`w-3 h-3 rounded-full ${index === currentImageIndex ? 'bg-red-500' : 'bg-gray-300'}`}
                    onClick={() => setCurrentImageIndex(index)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      {descriptionPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm" onClick={() => setDescriptionPopup(false)}>
          <div className="relative bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <button
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              onClick={() => setDescriptionPopup(false)}
            >
              <RxCross2 className="w-6 h-6" />
            </button>
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">About the space</h2>
              <p className="text-lg text-gray-700 leading-relaxed">
                {cardDetails.description}
              </p>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-gray-100 text-black py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-gray-700">Help Center</a></li>
                <li><a href="#" className="hover:text-gray-700">Safety information</a></li>
                <li><a href="#" className="hover:text-gray-700">Cancellation options</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">About Us</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-gray-700">Our story</a></li>
                <li><a href="#" className="hover:text-gray-700">Careers</a></li>
                <li><a href="#" className="hover:text-gray-700">Press</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Hosting</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-gray-700">Become a host</a></li>
                <li><a href="#" className="hover:text-gray-700">Host resources</a></li>
                <li><a href="#" className="hover:text-gray-700">Community forum</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Contact</h3>
              <ul className="space-y-2">
                <li><a href="mailto:support@airbnb.com" className="hover:text-gray-700">support@airbnb.com</a></li>
                <li><a href="#" className="hover:text-gray-700">Contact Us</a></li>
                <li><a href="#" className="hover:text-gray-700">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-700 text-center">
            <p>&copy; 2023 Airbnb Clone. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ViewCard;