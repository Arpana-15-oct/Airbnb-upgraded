import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { listingDataContext } from "../context/Listingcontext";
import StepHeader from "../Component/StepHeader";
import { toast } from "react-toastify";

const FACILITIES = ["WiFi", "Parking", "Pool", "AC", "Gym", "Laundry", "Security", "Elevator"];
const input = "w-full border border-gray-300 rounded-lg px-4 py-2.5 text-base outline-none focus:border-red-400 focus:ring-1 focus:ring-red-200 bg-white";
const isPreview = (src) => typeof src === "string" && src.startsWith("blob:");

function Listingpage1() {
  let navigate = useNavigate();
  let {
    title, setTitle,
    description, setDescription,
    frontEndImage1, setFrontEndImage1,
    frontEndImage2, setFrontEndImage2,
    frontEndImage3, setFrontEndImage3,
    setBackEndImage1, setBackEndImage2, setBackEndImage3,
    rent, setRent,
    landmark, setLandmark,
    city, setCity,
    facilities, setFacilities,
  } = useContext(listingDataContext);

  const makeHandler = (setBack, setFront) => (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      toast.error("Please choose an image under 5MB");
      e.target.value = "";
      return;
    }
    setBack(file);
    setFront(URL.createObjectURL(file));
  };
  const images = [
    { id: "img1", label: "Cover image", src: frontEndImage1, onChange: makeHandler(setBackEndImage1, setFrontEndImage1) },
    { id: "img2", label: "Image 2", src: frontEndImage2, onChange: makeHandler(setBackEndImage2, setFrontEndImage2) },
    { id: "img3", label: "Image 3", src: frontEndImage3, onChange: makeHandler(setBackEndImage3, setFrontEndImage3) },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <StepHeader step={1} label="Basic details" onBack={() => navigate("/")} />
      <form
        className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-5 md:p-8 flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          navigate("/listingpage2");
        }}
      >
        <h1 className="text-2xl font-bold text-gray-900">Set up your home</h1>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="title" className="font-medium text-gray-800">Title</label>
          <input id="title" type="text" maxLength={100} className={input} required value={title}
            onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 2 BHK house near the beach" />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="des" className="font-medium text-gray-800">Description</label>
          <textarea id="des" rows={4} maxLength={2000} className={input} required value={description}
            onChange={(e) => setDescription(e.target.value)} placeholder="Tell guests what makes your place special" />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="font-medium text-gray-800">Photos (3 required)</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {images.map(({ id, label, src, onChange }) => (
              <label key={id} htmlFor={id}
                className="relative aspect-[4/3] border-2 border-dashed border-gray-300 rounded-xl overflow-hidden flex items-center justify-center text-sm text-gray-500 cursor-pointer hover:border-red-400 transition">
                {isPreview(src)
                  ? <img src={src} alt={label} className="absolute inset-0 w-full h-full object-cover" />
                  : <span className="text-center px-2">+ {label}</span>}
                <input id={id} type="file" accept="image/*" className="sr-only" required={!isPreview(src)} onChange={onChange} />
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="rent" className="font-medium text-gray-800">Rent (Rs.)</label>
            <input id="rent" type="number" min="1" className={input} required value={rent}
              onChange={(e) => setRent(e.target.value)} placeholder="2500" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="city" className="font-medium text-gray-800">City</label>
            <input id="city" type="text" className={input} required value={city}
              onChange={(e) => setCity(e.target.value)} placeholder="Goa" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="landmark" className="font-medium text-gray-800">Landmark</label>
            <input id="landmark" type="text" className={input} required value={landmark}
              onChange={(e) => setLandmark(e.target.value)} placeholder="Baga Beach" />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-medium text-gray-800">Facilities</span>
          <div className="flex flex-wrap gap-2">
            {FACILITIES.map((f) => {
              const on = facilities.includes(f);
              return (
                <label key={f}
                  className={`px-4 py-1.5 rounded-full border text-sm cursor-pointer select-none transition ${on ? "bg-red-500 border-red-500 text-white" : "border-gray-300 text-gray-700 hover:border-gray-500"}`}>
                  <input type="checkbox" className="sr-only" checked={on}
                    onChange={(e) => setFacilities(e.target.checked ? [...facilities, f] : facilities.filter((x) => x !== f))} />
                  {f}
                </label>
              );
            })}
          </div>
        </div>

        <button className="w-full md:w-auto md:self-end px-12 py-3 bg-red-500 hover:bg-red-600 transition text-white text-lg font-medium rounded-lg">
          Next
        </button>
      </form>
    </div>
  );
}

export default Listingpage1;
