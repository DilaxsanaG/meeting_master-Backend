import mongoose from "mongoose";
import asyncHandler from "express-async-handler";
import UserModel from "../models/userModel.js";
import FacultyModel from "../models/facultyModel.js";
import StudentModel from "../models/studentModel.js";
import generateToken from "../utils/generateToken.js";


//get all users
//@access admin
export const getUsers = asyncHandler(async (req, res) => {

  const users = await UserModel.find({})
    .populate({
      path: 'student', 
      select: 'studentId intake degree -_id' 
    })
    .populate({
      path: 'faculty', 
      select: 'name code -_id'
    })
    .select('-password -__v')
    .lean(); // Convert to plain JavaScript objects for better performance

  res.status(200).json(users);
})

//get all staff users
//@access public
export const getStaffUsers = asyncHandler(async (req, res) => {

   const { faculty } = req.query;  // faculty code, e.g. "SCIENCE"

  if (!faculty) {
    return res.status(400).json({ message: 'Faculty code is required' });
  }

  // First, find the faculty document by its code
  const facultyDoc = await FacultyModel.findOne({ code: faculty })
    .select('_id')
    .lean();

  if (!facultyDoc) {
    return res.status(404).json({ message: 'Faculty not found' });
  }

  // Now fetch users whose faculty matches that ID
  const users = await UserModel.find({ faculty: facultyDoc._id, role: 'Staff' })
    .populate({
      path: 'faculty',
      select: 'name code -_id'
    })
    .select('-password -__v')
    .lean();

  res.status(200).json(users);
})

//register a new user
// @access public
export const registerUser = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { username, email, password, name, studentId, faculty, intake, degree, contact, position } = req.body;

    // Check if user already exists
    const userExists = await UserModel.findOne({ email }).session(session);
    if (userExists) {
      await session.abortTransaction();
      session.endSession();
      res.status(400);
      throw new Error('User already exists');
    }

    // Check if faculty exists
    const fac = await FacultyModel.findOne({ code: faculty }).session(session);
    if (!fac) {
      await session.abortTransaction();
      session.endSession();
      res.status(400);
      throw new Error('Faculty does not exist');
    }

    // Create user
    const user = await UserModel.create([{
      username,
      email,
      password,
      name,
      faculty: fac._id,
      contact,
      position: position || 'student' // Default to student if not specified
    }], { session });


    if (!user[0]) {
      await session.abortTransaction();
      session.endSession();
      res.status(400);
      throw new Error('Failed to create user');
    }

    const createdUser = user[0];

    // Create student record if the user is a student
    if (createdUser.position === 'student') {
      if (!studentId) {
        await session.abortTransaction();
        session.endSession();
        res.status(400);
        throw new Error('Student ID is required for student registration');
      }

      const student = await StudentModel.create([{
        userId: createdUser._id,
        studentId,
        intake,
        degree,
      }], { session });

      if (!student[0]) {
        await session.abortTransaction();
        session.endSession();
        res.status(400);
        throw new Error('Failed to create student record');
      }
    }

    // Commit the transaction
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      _id: createdUser._id,
      name: createdUser.name,
      username: createdUser.username,
      email: createdUser.email,
      position: createdUser.position,
      studentId: createdUser.position === 'student' ? studentId : undefined,
      isAdmin: createdUser.isAdmin,
      token: generateToken(createdUser._id),
    });

  } catch (error) {
    // Only abort transaction if it hasn't been aborted already
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    
    // Only end session if it hasn't been ended already
    if (session.hasEnded === false) {
      session.endSession();
    };
    
    console.error('Registration error:', error);
    
    // If it's our custom error, throw it, otherwise throw generic error
    if (error.message.includes('already exists') || 
        error.message.includes('does not exist') ||
        error.message.includes('required')) {
      res.status(400);
      throw error;
    } else {
      res.status(500);
      throw new Error('Registration failed. Please try again.\n ' + error.message);
    }
  }
};

//register a new user
// @access admin
export const registerUserAdmin = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { username, email, password, name, studentId, faculty, intake, degree, contact, position } = req.body;

    const role = req.body.role || 'Student'; // Default role to Student
    let isAdmin = role === 'Admin' ? true : false; // Default to not admin

    // Check if user already exists
    const userExists = await UserModel.findOne({ email }).session(session);
    if (userExists) {
      await session.abortTransaction();
      session.endSession();
      res.status(400);
      throw new Error('User already exists');
    }

    // Check if faculty exists
    const fac = await FacultyModel.findOne({ code: faculty }).session(session);
    if (!fac) {
      await session.abortTransaction();
      session.endSession();
      res.status(400);
      throw new Error('Faculty does not exist');
    }

    // Create user
    const user = await UserModel.create([{
      username,
      email,
      password,
      name,
      faculty: fac._id,
      contact,
      position: position || 'student', // Default to student if not specified
      role,
      isAdmin,
    }], { session });


    if (!user[0]) {
      await session.abortTransaction();
      session.endSession();
      res.status(400);
      throw new Error('Failed to create user');
    }

    const createdUser = user[0];

    if (role === 'Student') {
      // Create student record if the user is a student
      if (createdUser.position === 'student') {
        if (!studentId) {
          await session.abortTransaction();
          session.endSession();
          res.status(400);
          throw new Error('Student ID is required for student registration');
        }

        const student = await StudentModel.create([{
          userId: createdUser._id,
          studentId,
          intake,
          degree,
        }], { session });

        if (!student[0]) {
          await session.abortTransaction();
          session.endSession();
          res.status(400);
          throw new Error('Failed to create student record');
        }
      }
    }

    // Commit the transaction
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      _id: createdUser._id,
      name: createdUser.name,
      username: createdUser.username,
      email: createdUser.email,
      position: createdUser.position,
      studentId: createdUser.position === 'student' ? studentId : undefined,
      isAdmin: createdUser.isAdmin,
      token: generateToken(createdUser._id),
    });

  } catch (error) {
    // Only abort transaction if it hasn't been aborted already
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    // Only end session if it hasn't been ended already
    if (session.hasEnded === false) {
      session.endSession();
    };

    console.error('Registration error:', error);

    // If it's our custom error, throw it, otherwise throw generic error
    if (error.message.includes('already exists') ||
      error.message.includes('does not exist') ||
      error.message.includes('required')) {
      res.status(400);
      throw error;
    } else {
      res.status(500);
      throw new Error('Registration failed. Please try again.\n ' + error.message);
    }
  }
};

//@access public
//login
export const authUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body
  const user = await UserModel.findOne({ email })
  if (user && (user.matchPassword(password))) {
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      token: generateToken(user._id),
    })
  } else {
    res.status(401)
    throw new Error('Invalid email or password')
  }
})

//@access only admin
export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error('invalid user id')
  }

  const user = await UserModel.findById(id)
  if (user) {
    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      studentId: user.studentId,
      faculty: user.faculty,
      intake: user.intake,
      degree: user.degree,
      contact: user.contact,
      isAdmin: user.isAdmin,
    })
  } else {
    res.status(404)
    throw new Error('user not found')
  }
})

export //@access only admin
  const deleteUser = asyncHandler(async (req, res) => {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new Error('invalid user id')
    }

    const user = await UserModel.findByIdAndDelete(id)

    if (user) {
      res.status(200).json({ success: true, message: 'successfully removed' })
    } else {
      res.status(404)
      throw new Error('user not found')
    }
  })