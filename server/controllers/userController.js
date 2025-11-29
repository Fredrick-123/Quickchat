// import { generateToken } from "../lib/utils.js";
// import User from "../models/User.js";
// import bcrypt from "bcryptjs";
// import cloudinary from "../lib/cloudinary.js";



// // Signup a new user
// export const signup = async (req, res) => {
//   const { fullName, email, password, bio, profilePic } = req.body;

//   try {
//     if (!fullName || !email || !password || !bio) {
//       return res.json({ success: false, message: "Missing Details" });
//     }

//     const user = await User.findOne({ email });
//     if (user) {
//       return res.json({ success: false, message: "User already exists" });
//     }

//     const salt = await bcrypt.genSalt(10);
//     const hashedPassword = await bcrypt.hash(password, salt);

//     const newUser = await User.create({
//       fullName,
//       email,
//       password: hashedPassword,
//       bio,
//       profilePic: profilePic || "",
//     });

//     const token = generateToken(newUser._id);

//     return res.json({
//       success: true,
//       userData: newUser,
//       token,
//       message: "Account created successfully",
//     });

//   } catch (error) {
//     console.log(error.message);
//     return res.json({ success: false, message: error.message });
//   }
// };

// // Controller to login a user
// export const login = async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     const userData = await User.findOne({ email });
//     if (!userData) {
//       return res.json({ success: false, message: "User not found" });
//     }

//     const isPasswordCorrect = await bcrypt.compare(password, userData.password);
//     if (!isPasswordCorrect) {
//       return res.json({ success: false, message: "Invalid credentials" });
//     }

//     const token = generateToken(userData._id);

//     return res.json({
//       success: true,
//       userData,
//       token,
//       message: "Login successful",
//     });

//   } catch (error) {
//     console.log(error.message);
//     return res.json({ success: false, message: error.message });
//   }
// };

// // Controller to check if user is authenticated
// export const checkAuth = (req, res) => {
//   return res.json({ success: true, user: req.user });
// };







// import cloudinary from "../lib/cloudinary.js";
// import { generateToken } from "../lib/utils.js";
// import User from "../models/User.js";



// Controller to update user profile details
// export const updateProfile = async (req, res) => {
//   try {
//     const { profilePic, bio, fullName } = req.body; // Correct destructuring
//     const userId = req.user._id;

//     let updatedUser;

//     if (!profilePic) {
//       // Update only bio and fullName
//       updatedUser = await User.findByIdAndUpdate(
//         userId,
//         { bio, fullName },
//         { new: true }
//       );
//     } else {
//       // Upload profilePic to Cloudinary
//       const upload = await cloudinary.uploader.upload(profilePic, {
//         folder: "chat-app-profiles", // optional folder in Cloudinary
//       });

//       updatedUser = await User.findByIdAndUpdate(
//         userId,
//         { profilePic: upload.secure_url, bio, fullName },
//         { new: true }
//       );
//     }

//     return res.json({ success: true, user: updatedUser });

//   } catch (error) {
//     console.log(error.message);
//     return res.json({ success: false, message: error.message });
//   }
// };

// import User from "../models/User.js";
// import bcrypt from "bcryptjs";
// import jwt from "jsonwebtoken";
// import cloudinary from "../lib/cloudinary.js";

// // generate token
// const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// export const signup = async (req, res) => {
//   const { fullName, email, password, bio } = req.body;
//   if (!fullName || !email || !password) return res.json({ success: false, message: "Missing fields" });


//   const existing = await User.findOne({ email });
//   if (existing) return res.json({ success: false, message: "User exists" });

//   const hashed = await bcrypt.hash(password, 10);
//   const user = await User.create({ fullName, email, password: hashed, bio });
//   const token = generateToken(user._id);
//   res.json({ success: true, userData: user, token });
// };

// export const login = async (req, res) => {
//   const { email, password } = req.body;
//   const user = await User.findOne({ email });
//   if (!user) return res.json({ success: false, message: "User not found" });

//   const match = await bcrypt.compare(password, user.password);
//   if (!match) return res.json({ success: false, message: "Invalid credentials" });

//   const token = generateToken(user._id);
//   res.json({ success: true, userData: user, token });
// };

// export const checkAuth = async (req, res) => {
//   res.json({ success: true, user: req.user });
// };

// export const updateProfile = async (req, res) => {
//   const { fullName, bio } = req.body;
//   const updated = await User.findByIdAndUpdate(req.user._id, { fullName, bio }, { new: true });
//   res.json({ success: true, user: updated });
// };


import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cloudinary from "../lib/cloudinary.js";

// Generate JWT token
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// Signup controller
export const signup = async (req, res) => {
  try {
    const { fullName, email, password, bio, profilePic } = req.body;

    if (!fullName || !email || !password) {
      return res.json({ success: false, message: "Missing fields" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.json({ success: false, message: "User already exists" });

    // Upload profilePic if provided
    let profilePicUrl = "";
    if (profilePic) {
      const upload = await cloudinary.uploader.upload(profilePic, {
        folder: "chat-app-profiles",
      });
      profilePicUrl = upload.secure_url;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      bio,
      profilePic: profilePicUrl,
    });

    const token = generateToken(user._id);

    res.json({ success: true, userData: user, token });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Login controller
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, message: "Invalid credentials" });

    const token = generateToken(user._id);
    res.json({ success: true, userData: user, token });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};

// Check authentication
export const checkAuth = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// Update profile
export const updateProfile = async (req, res) => {
  try {
    const { fullName, bio, profilePic } = req.body;
    let updateData = { fullName, bio };

    // Upload new profilePic if provided
    if (profilePic) {
      const upload = await cloudinary.uploader.upload(profilePic, {
        folder: "chat-app-profiles",
      });
      updateData.profilePic = upload.secure_url;
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updateData, { new: true });
    res.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error(error);
    res.json({ success: false, message: error.message });
  }
};
