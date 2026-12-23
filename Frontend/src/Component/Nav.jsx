import  { useContext, useEffect, useState } from "react";
import logo from "../assets/logo.png";
import { FiSearch } from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import { CgProfile } from "react-icons/cg";
import { MdWhatshot, MdOutlinePool, MdBedroomParent } from "react-icons/md";
import { FaTreeCity, FaShop, FaArrowLeftLong } from "react-icons/fa6";
import { BiBuildingHouse } from "react-icons/bi";
import { IoBedOutline } from "react-icons/io5";
import { GiWoodCabin, GiFamilyHouse } from "react-icons/gi";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { authDataContext } from "../context/AuthContext";
import { userDataContext } from "../context/UserContext";
import { listingDataContext } from "../context/Listingcontext";

const categories = [
  { key: "trending", label: "Trending", Icon: MdWhatshot },
  { key: "Villa", label: "Villa", Icon: GiFamilyHouse },
  { key: "Farm House", label: "Farm House", Icon: FaTreeCity },
  { key: "Pool House", label: "Pool House", Icon: MdOutlinePool },
  { key: "Rooms", label: "Rooms", Icon: MdBedroomParent },
  { key: "Flat", label: "Flat", Icon: BiBuildingHouse },
  { key: "PG", label: "PG", Icon: IoBedOutline },
  { key: "Cabins", label: "Cabins", Icon: GiWoodCabin },
  { key: "Shop", label: "Shop", Icon: FaShop },
];

export default function Nav({ isViewCard = false, title = '', onBack, onShare, onSave }) {
  const [showpop, setshowpop] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const {userData, setUserData} = useContext(userDataContext);
  const navigate = useNavigate();
  const { serverUrl } = useContext(authDataContext);
  let [cate, setCate] = useState();
  const [input, setInput] = useState("");
  let {
    listingData,
    setListingData,
    setNewListData,
    newListData,
    searchData,
    handleSearch,
    handleViewCard
  } = useContext(listingDataContext);

  const handleLogOut = async () => {
    try {
      console.log("serverUrl =>", serverUrl);

      if (!serverUrl) {
        throw new Error("serverUrl is not defined in AuthContext");
      }

      const result = await axios.post(
        `${serverUrl}/api/auth/logout`,
        {},
        { withCredentials: true }
      );
      setUserData(null);

      console.log("✅ Logout response:", result.data);

      // redirect to login
      navigate("/login");
    } catch (error) {
      console.error("❌ Logout error:", error.message);
    }
  };
  const handleCategory = (category) => {
    setCate(category === "trending" ? "" : category);
  };
  const handleClick = (id) => {
    if (userData) {
      handleViewCard(id);
    } else {
      navigate("/login");
    }
  };
  // Home page: the search box filters the listing grid live (together with the selected category)
  useEffect(() => {
    if (isViewCard) return;
    const text = input.trim().toLowerCase();
    let list = listingData || [];
    if (cate) list = list.filter((l) => l.category === cate);
    if (text) {
      list = list.filter((l) =>
        [l.title, l.city, l.landmark, l.category].some((v) => v?.toLowerCase().includes(text))
      );
    }
    setNewListData(list);
  }, [input, cate, listingData]);
  // Listing detail page: keep the dropdown of suggestions
  useEffect(() => {
    if (isViewCard) handleSearch(input);
  }, [input]);
  if (isViewCard) {
    return (
      <header className="sticky top-0 z-50 bg-gray-100 shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={onBack}
              className="flex items-center justify-center w-10 h-10 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
            >
              <FaArrowLeftLong className="w-5 h-5 text-white" />
            </button>
            <div className="w-[40%] relative" onMouseEnter={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)}>
              <input
                type="text"
                className="w-[100%] px-[30px] py-[10px] border border-gray-300 shadow-sm focus:shadow-md focus:border-red-400 transition outline-none overflow-auto rounded-[50px] text-[15px] bg-white"
                placeholder="Any Where | Any Location | Any City"
                onChange={(e) => setInput(e.target.value)}
                value={input}
              />
              <button className="absolute p-[10px] rounded-[30px] bg-[red] right-[3%] top-[5px]">
                <FiSearch className="w-[15px] h-[15px] text-[white]" />
              </button>
            </div>
            <button
              className="px-[20px] py-[10px] flex items-center justify-center gap-[5px] bg-white border border-gray-300 rounded-[30px] hover:shadow-md transition"
              onClick={() => setshowpop((prev) => !prev)}
            >
              <GiHamburgerMenu className="w-[18px] h-[18px] text-black" />
              {userData == null && (
                <span>
                  <CgProfile className="w-[21px] h-[21px] text-black" />
                </span>
              )}
              {userData != null && (
                <span className="w-[30px] h-[30px] bg-black text-white rounded-full flex items-center justify-center">
                  {userData?.name.slice(0, 1)}
                </span>
              )}
            </button>

          </div>
        </div>
        {searchData?.length > 0 && isHovering && (
          <div className="w-[100vw] h-[450px] flex flex-col gap-[20px] absolute top-[70px] overflow-auto left-[0] justify-start items-center">
            <div className="max-w-[700px] w-[100vw] h-[300px] overflow-hidden flex flex-col bg-[#fefdfd] p-[20px] rounded-lg border-[1px] border-[#a2a1a1]">
              {searchData.map((search) => (
                <div key={search._id} className="border-b border-gray-200 px-3 py-3 cursor-pointer hover:bg-red-50 rounded" onClick={()=>handleClick(search._id)}>
                  {search.title} in {search.landmark},{search.city}
                </div>
              ))}
            </div>
          </div>
        )}
        {showpop && (
          <div className="w-[230px] absolute bg-white top-[110%] right-0 border border-gray-200 shadow-xl z-10 rounded-2xl overflow-hidden">
            <ul className="w-[100%] text-[15px] flex items-start flex-col py-2">
              {!userData && (
                <li
                  className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                  onClick={() => {
                    navigate("/login");
                    setshowpop(false);
                  }}
                >
                  Login
                </li>
              )}
              {userData && (
                <li
                  className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                  onClick={() => {
                    handleLogOut();
                    setshowpop(false);
                  }}
                >
                  Logout
                </li>
              )}
              <div className="w-[100%] h-[1px] bg-[#c1c0c0]"></div>
              <li
                className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                onClick={() => {
                  navigate("/listingpage1");
                  setshowpop(false);
                }}
              >
                List your Home
              </li>
              <li
                className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                onClick={() => {
                  navigate("/mylisting");
                  setshowpop(false);
                }}
              >
                My Listing
              </li>

              <li
                className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                onClick={() => {
                  navigate("/mybooking");
                  setshowpop(false);
                }}
              >
                My Booking
              </li>
            </ul>
          </div>
        )}
      </header>
    );
  }

  return (
    <div className="fixed top-0 bg-white z-[20] shadow-sm">
      <div className="w-[100vw] min-h-[70px] px-[20px] flex items-center justify-between md:px-[40px]">
        <div>
          <img src={logo} alt="logo" className="w-[130px]" />
        </div>
        <div className="w-[40%] relative hidden md:block" onMouseEnter={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)}>
          <input
            type="text"
            className="w-[100%] px-[30px] py-[10px] border border-gray-300 shadow-sm focus:shadow-md focus:border-red-400 transition outline-none overflow-auto rounded-[50px] text-[15px] bg-white"
            placeholder="Any Where | Any Location | Any City"
            onChange={(e) => setInput(e.target.value)}
            value={input}
          />
          <button className="absolute p-[10px] rounded-[30px] bg-[red] right-[3%] top-[5px]">
            <FiSearch className="w-[15px] h-[15px] text-[white]" />
          </button>
        </div>

        <div className="flex items-center justify-center gap-[10px] relative">
          <button
            className="px-[20px] py-[10px] flex items-center justify-center gap-[5px] bg-white border border-gray-300 rounded-[30px] hover:shadow-md transition"
            onClick={() => setshowpop((prev) => !prev)}
          >
            <GiHamburgerMenu className="w-[18px] h-[18px] text-black" />
            {userData == null && (
              <span>
                <CgProfile className="w-[21px] h-[21px] text-black" />
              </span>
            )}
            {userData != null && (
              <span className="w-[30px] h-[30px] bg-black text-white rounded-full flex items-center justify-center">
                {userData?.name.slice(0, 1)}
              </span>
            )}
          </button>
          {showpop && (
            <div className="w-[230px] absolute bg-white top-[110%] right-0 border border-gray-200 shadow-xl z-10 rounded-2xl overflow-hidden">
              <ul className="w-[100%] text-[15px] flex items-start flex-col py-2">
                {!userData && (
                  <li
                    className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                    onClick={() => {
                      navigate("/login");
                      setshowpop(false);
                    }}
                  >
                    Login
                  </li>
                )}
                {userData && (
                  <li
                    className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                    onClick={() => {
                      handleLogOut();
                      setshowpop(false);
                    }}
                  >
                    Logout
                  </li>
                )}
                <div className="w-[100%] h-[1px] bg-[#c1c0c0]"></div>
                <li
                  className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                  onClick={() => {
                    navigate("/listingpage1");
                    setshowpop(false);
                  }}
                >
                  List your Home
                </li>
                <li
                  className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                  onClick={() => {
                    navigate("/mylisting");
                    setshowpop(false);
                  }}
                >
                  My Listing
                </li>

                <li
                  className="w-[100%] px-[15px] py-[10px] hover:bg-[#f4f3f3] cursor-pointer"
                  onClick={() => {
                    navigate("/mybooking");
                    setshowpop(false);
                  }}
                >
                  My Booking
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Search input for mobile */}
      <div className="w-[100%] h-[60px] flex items-center justify-center md:hidden relative">
        <div className="w-[80%] relative" onFocus={() => setIsHovering(true)} onBlur={() => setTimeout(() => setIsHovering(false), 200)}>
          <input
            type="text"
            className="w-[100%] px-[30px] py-[10px] border border-gray-300 shadow-sm focus:shadow-md focus:border-red-400 transition outline-none overflow-auto rounded-[50px] text-[15px] bg-white"
            placeholder="Any Where | Any Location | Any City"
            onChange={(e) => setInput(e.target.value)}
            value={input}
          />
          <button className="absolute p-[10px] rounded-[30px] bg-[red] right-[2%] top-[5px]">
            <FiSearch className="w-[15px] h-[15px] text-[white]" />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="w-[100vw] bg-white flex items-center gap-2 overflow-x-auto md:justify-center px-4 py-2 border-t border-gray-200 shadow-sm">
        {categories.map(({ key, label, Icon }) => {
          const active = key === "trending" ? !cate : cate === key;
          return (
            <button
              key={key}
              onClick={() => handleCategory(key)}
              className={`flex flex-col items-center gap-1 text-[13px] whitespace-nowrap px-4 py-2 border-b-2 transition-colors ${
                active ? "border-red-500 text-black font-semibold" : "border-transparent text-gray-500 hover:text-black hover:border-gray-300"
              }`}
            >
              <Icon className="w-[22px] h-[22px]" />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
