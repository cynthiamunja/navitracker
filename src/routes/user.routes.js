import { Router } from "express";
import { adminActivateStaff, adminCreateStaff, adminDeactivateStaff, forgotPassword, getCurrentUser, login, registerCustomer, resetPassword, searchUsersByEmail, updateUser } from "../controllers/user.controller.js";
import { authorize } from "../middleware/auth.middleware.js";
//import { authorize } from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.route("/registerCustomer").post(registerCustomer);
userRouter.route("/registerStaff").post(adminCreateStaff)
userRouter.route("/login").post(login)
userRouter.route("/forgotPassword").post(forgotPassword)
userRouter.route("/resetPassword/:token").patch(resetPassword)
userRouter.route("/activateStaff/:userId").patch(adminActivateStaff)
userRouter.route("/deactivateStaff/:userId").patch(adminDeactivateStaff)
userRouter.route("/updateUser").patch(authorize(), updateUser)
userRouter.route("/searchUsers").get(authorize(), searchUsersByEmail)
userRouter.route("/getCurrentUser").get(authorize(), getCurrentUser)


export default userRouter
