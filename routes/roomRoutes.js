import { Router } from "express";
import { admin, protect } from "../middleware/authMiddleware.js";
import { createRoom, deleteRoom, getRoom, listRooms, updateRoom } from "../controllers/roomController.js";
const router = Router();

// Public reads
router.get('/', listRooms);
router.get('/:id', getRoom);

// Admin writes
router.post('/', protect, admin, createRoom);
router.put('/:id', protect, admin, updateRoom);
router.delete('/:id', protect, admin, deleteRoom);

export default router;