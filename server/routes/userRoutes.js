import express from "express";
import { checkAuth, login, signup, updateProfile } from "../controllers/userController.js";
import { protectRoute } from "../middleware/auth.js";

const userRouter = express.Router();

userRouter.post("/signup", signup);
userRouter.post("/login", login);
// userRouter.put("/update-profile", protectRoute, updateProfile);
userRouter.put("/update-profile", protectRoute, updateProfile);

userRouter.get("/check", protectRoute, checkAuth);

export default userRouter;

// import express from "express";
// import { signup, login, checkAuth, updateProfile } from "../controllers/userController.js";
// import { protectRoute } from "../middleware/auth.js";

// const router = express.Router();

// router.post("/signup", signup);
// router.post("/login", login);
// router.get("/check", protectRoute, checkAuth);
// router.put("/update-profile", protectRoute, updateProfile);

// export default router;
