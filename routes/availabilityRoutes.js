import { Router } from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import { createSlot, createSlotsBulk, deleteSlot, listStaffFreeSlots } from "../controllers/availabilityController.js";

const router = Router();

// Public list of free slots for a staff
router.get('/:staffId', listStaffFreeSlots);

// Staff/Admin create slots
router.post('/', protect, authorizeRoles('Staff', 'Admin'), createSlot);
router.post('/bulk', protect, authorizeRoles('Staff', 'Admin'), createSlotsBulk);

// Delete a slot (only owner staff or admin; only if not booked)
router.delete('/:id', protect, authorizeRoles('Staff', 'Admin'), deleteSlot);

export default router;