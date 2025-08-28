import { Router } from "express";
import { admin, protect } from "../middleware/authMiddleware.js";
import { createFaculty, deleteFaculty, getFaculties, getFaculty, updateFaculty } from "../controllers/facultyController.js";

const router = Router();

router.get('/', getFaculties);
router.get('/:id', getFaculty);

// Admin protected
router.post('/', protect, admin, createFaculty);
router.put('/:id', protect, admin, updateFaculty);
router.delete('/:id', protect, admin, deleteFaculty);

export default router;