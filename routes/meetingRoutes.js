import { Router } from "express";
import { admin, authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { book, cancel, listForStaff, listForStudent } from "../controllers/meetingController.js";

const router = Router();

// Student books
router.post('/book', protect, authorizeRoles('Student'), book);

// Lists
router.get('/student', protect, listForStudent);
router.get('/staff', protect, listForStaff);

// Cancel
router.put('/:id/cancel', protect, cancel);

export default router;