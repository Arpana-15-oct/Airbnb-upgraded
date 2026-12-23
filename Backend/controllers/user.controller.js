// import User from "../model/user.model.js";
// export const getCurrentUser = async (req, res) => {
//   try {
//     let user = await User.findById(req.userId)
//       .select("-password")
//       .populate(
//         "listing",
//         "title image1 image2 image3 rent category city landmark isBooked host ratings"
//       )
//       .populate(
//         "booking",
//         "title image1 image2 image3 rent category city landmark isBooked host ratings"
//       );
//     if (!user) {
//       return res.status(404).json({ message: "user not found" });
//     }
//     return res.status(200).json(user);
//   } catch (error) {
//     res.status(500).json({ message: `getCurrentUser error ${error}` });
//   }
// };

import User from "../model/user.model.js";

export const getCurrentUser = async (req, res) => {
  
  try {
    let user = await User.findById(req.userId)
      .select("-password")
      .populate(
        "listing",
        "title image1 image2 image3 rent category city landmark isBooked host ratings"
      )
      .populate(
        "booking",
        "title image1 image2 image3 rent category city landmark isBooked host ratings"
      );
    
    if (!user) {
      console.log("❌ User not found in database");
      return res.status(404).json({ message: "user not found" });
    }
    
    console.log("✅ User found:", user.email);
    return res.status(200).json(user);
  } catch (error) {
    console.log("❌ Error in getCurrentUser:", error);
    res.status(500).json({ message: `getCurrentUser error ${error}` });
  }
};

// Toggle a listing in the user's wishlist
export const toggleWishlist = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "user not found" });
    const exists = user.wishlist.some((w) => w.toString() === id);
    await User.findByIdAndUpdate(req.userId, exists ? { $pull: { wishlist: id } } : { $addToSet: { wishlist: id } });
    return res.status(200).json({ wishlisted: !exists });
  } catch (error) {
    return res.status(500).json({ message: `wishlist error ${error.message}` });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate("wishlist");
    if (!user) return res.status(404).json({ message: "user not found" });
    return res.status(200).json(user.wishlist);
  } catch (error) {
    return res.status(500).json({ message: `wishlist error ${error.message}` });
  }
};
