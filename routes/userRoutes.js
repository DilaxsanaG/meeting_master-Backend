import { Router } from "express";
import { authUser, deleteUser, getStaffUsers, getUserById, getUsers, registerUser, registerUserAdmin } from "../controllers/userController.js";
import { admin, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.route("/")
  .post(registerUser)
  .get(protect,getUsers)

router.route("/staff").get(getStaffUsers);

router.route("/registerAdmin")
  .post(registerUserAdmin)

router.route("/login")
  .post(authUser);

router.route("/:id")
  .get(protect, admin, getUserById) 
  .delete(protect, admin, deleteUser) 

export default router;