import multer from "multer";
import fs from "fs";

fs.mkdirSync("./public",{recursive:true}) // make sure upload folder exists

let storage=multer.diskStorage({
  destination:(req,file,cb)=>{
    cb(null,"./public")},
    filename:(req,file,cb)=>{
      cb(null,`${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g,"_")}`)
    }
})
const fileFilter=(req,file,cb)=>{
  if(file.mimetype.startsWith("image/")) cb(null,true)
  else cb(new Error("Only image files are allowed"))
}
const upload =multer({storage,fileFilter,limits:{fileSize:5*1024*1024}})

export default upload;