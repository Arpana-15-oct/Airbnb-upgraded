import React, { useContext } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import  Home  from "./pages/Home";
import  SignUp  from "./pages/SignUp";
import  Login  from "./pages/Login";
import Listingpage1 from "./pages/Listingpage1";
import ListingPage2 from "./pages/ListingPage2";
import ListingPage3 from "./pages/ListingPage3";
import MyListing from "./pages/MyListing";
import ViewCard from "./pages/ViewCard";
import MyBooking from "./pages/MyBooking";
import Booked from "./pages/Booked";
import {ToastContainer ,toast} from 'react-toastify';
import { userDataContext } from "./context/UserContext";
const App = () => {
  const { userData, authChecked } = useContext(userDataContext);
  // wait for the first login check, otherwise refreshing a protected page redirects to Home
  if (!authChecked) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>;
  return (
    <>
    <ToastContainer />
      <Routes>
        <Route path="/" element={<Home/>} /> 
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp/>} />
         <Route path="/listingpage1" 
         element={userData !=null ? <Listingpage1/>:<Navigate to ={"/"}/>} />
         <Route path="/listingpage2" 
         element={userData !=null ? <ListingPage2/>:<Navigate to= {"/"}/>} />
          <Route path="/listingpage3" 
          element={userData !=null ? <ListingPage3/>:<Navigate to ={"/"}/>}/>
          <Route path="/mylisting" 
          element={userData !=null ? <MyListing/>:<Navigate to ={"/"}/>}/>
          <Route path="/viewcard" 
          element={userData !=null ? <ViewCard/>:<Navigate to ={"/"}/>}/>
           <Route path="/mybooking" 
          element={userData !=null ? <MyBooking/>:<Navigate to ={"/"}/>}/>
            <Route path="/booked" 
          element={userData !=null ? <Booked/>:<Navigate to ={"/"}/>}/>
      </Routes>
    
    </>
  );
};

export default App;
