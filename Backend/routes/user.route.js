import express from "express"
import isAuth from "../middleware/isAuth.js"
import { getCurrentUser, getWishlist, toggleWishlist } from "../controllers/user.controller.js"




let userRouter = express.Router()
userRouter.get("/currentuser",isAuth,getCurrentUser)
userRouter.get("/wishlist",isAuth,getWishlist)
userRouter.post("/wishlist/:id",isAuth,toggleWishlist)

export default userRouter