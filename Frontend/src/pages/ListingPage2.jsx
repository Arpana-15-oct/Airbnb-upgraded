import React, { useContext } from "react";
import { MdOutlinePool, MdBedroomParent } from "react-icons/md";
import { FaTreeCity, FaShop } from "react-icons/fa6";
import { BiBuildingHouse } from "react-icons/bi";
import { IoBedOutline } from "react-icons/io5";
import { GiWoodCabin, GiFamilyHouse } from "react-icons/gi";
import { useNavigate } from "react-router-dom";
import { listingDataContext } from "../context/Listingcontext";
import StepHeader from "../Component/StepHeader";

const CATEGORIES = [
  { name: "Villa", Icon: GiFamilyHouse },
  { name: "Farm House", Icon: FaTreeCity },
  { name: "Pool House", Icon: MdOutlinePool },
  { name: "Flat", Icon: BiBuildingHouse },
  { name: "PG", Icon: IoBedOutline },
  { name: "Cabins", Icon: GiWoodCabin },
  { name: "Shop", Icon: FaShop },
  { name: "Rooms", Icon: MdBedroomParent },
];

export default function ListingPage2() {
  let navigate = useNavigate();
  let { category, setCategory } = useContext(listingDataContext);
  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <StepHeader step={2} label="Category" onBack={() => navigate("/listingpage1")} />
      <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-sm p-5 md:p-8">
        <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-6">
          Which of these best describes your place?
        </h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {CATEGORIES.map(({ name, Icon }) => {
            const selected = category === name;
            return (
              <button
                type="button"
                key={name}
                onClick={() => setCategory(name)}
                className={`h-[100px] flex flex-col items-center justify-center gap-2 rounded-xl border-2 transition ${
                  selected ? "border-red-500 bg-red-50 text-red-600 font-semibold" : "border-gray-200 hover:border-gray-400 text-gray-800"
                }`}
              >
                <Icon className="w-6 h-6" />
                {name}
              </button>
            );
          })}
        </div>
        <div className="flex justify-end mt-8">
          <button
            className="w-full md:w-auto px-12 py-3 bg-red-500 hover:bg-red-600 text-white text-lg font-medium rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
            onClick={() => navigate("/listingpage3")}
            disabled={!category}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
