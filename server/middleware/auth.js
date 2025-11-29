import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.headers.token; // or req.headers.authorization if using Bearer
    if (!token) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    req.user = user; // attach user to request object
    next(); // allow request to continue

  } catch (error) {
    console.log(error.message);
    // return res.status(401).json({ success: false, message: "Unauthorized" });
    res.json({ success: false, message: error.message });
  }
};

// import jwt from "jsonwebtoken";
// import User from "../models/User.js";

// export const protectRoute = async (req, res, next) => {
//   try {
//     const token = req.headers.token;
//     if (!token) return res.status(401).json({ success: false, message: "Unauthorized" });

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id).select("-password");
//     if (!user) return res.status(401).json({ success: false, message: "Unauthorized" });

//     req.user = user;
//     next();
//   } catch (error) {
//     res.status(401).json({ success: false, message: "Unauthorized" });
//   }
// };
