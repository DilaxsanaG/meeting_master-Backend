import expressAsyncHandler from "express-async-handler"
import jwt from "jsonwebtoken";
import UserModel from "../models/userModel.js";

const protect = expressAsyncHandler(async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(' ')[1]
      const decoded = jwt.verify(token,process.env.JWT_SECRET)
      req.user = await UserModel.findById(decoded.id).select('-password') // find user and removing password property
      next()
    } catch (error) {
      res.status(401);
      throw new Error("Not authorized, token failed");
    }
  }
  if (!token) {
    res.status(401)
    throw new Error('Not authorized, no token')
  }
})

const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next()
  } else {
    res.status(401)
    throw new Error('Not authorized only admin can perform')
  }
}

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if(req.user && roles.includes(req.user.role)) {
      next();
    } else {
      res.status(403);
      throw new Error(`Role ${req.user.role} is not allowed to access this resource`);
    }
  }
}

export { protect, admin, authorizeRoles };