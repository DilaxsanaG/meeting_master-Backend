import Availability from '../models/availabilityModel.js';
import RoomModel from '../models/roomModel.js';
import { toDate, dayRange, combineDateTime, timeStringToDate } from '../utils/time.js';

// STAFF/ADMIN: create a single availability slot, with optional room conflict prevention
export const createSlot = async (req, res, next) => {
  try {
    const actingUserId = req.user.id;
    // if (req.user.role !== 'Staff' && req.user.role !== 'Admin') {
    //   return res.status(403).json({ message: 'Only staff/admin can create availability' });
    // }

    const staffId = req.user.role === 'Admin' && req.body.staff ? req.body.staff : actingUserId;
    const { date, start, end, note, room } = req.body;
    const startD = combineDateTime(date, start);
    const endD = combineDateTime(date, end);
    if (endD <= startD) return res.status(400).json({ message: 'end must be after start' });

    // --- Check overlap for same staff ---
    const staffConflict = await Availability.findOne({
      staff: staffId,
      $or: [
        { start: { $lt: endD }, end: { $gt: startD } } // any overlap
      ]
    });
    if (staffConflict) {
      return res.status(400).json({ message: 'This staff member already has an overlapping slot.' });
    }

    // Room overlap prevention: any existing slot in same room that overlaps
    if (room) {
      let roomExists = await RoomModel.exists({ name: room });
      if (!roomExists) return res.status(404).json({ message: 'Room not found' });
      const conflict = await Availability.exists({
        room: roomExists._id,
        start: { $lt: endD },
        end: { $gt: startD },
      });

      if (conflict) return res.status(409).json({ message: 'Room already has an overlapping slot' });

      const slot = await Availability.create({ staff: staffId, room: roomExists._id || undefined, start: startD, end: endD, note });
      res.status(201).json(slot);
    }

  } catch (err) { next(err); }
};

// STAFF/ADMIN: create multiple slots (bulk) with room conflict checks
export const createSlotsBulk = async (req, res, next) => {
  try {
    const staffId = req.user.role === 'Admin' && req.body.staff ? req.body.staff : req.user.id;
    const { slots = [] } = req.body; // [{start, end, note?, room?}, ...]
    if (!Array.isArray(slots) || slots.length === 0) return res.status(400).json({ message: 'No slots provided' });

    for (const s of slots) {
      const startD = combineDateTime(s.date, s.start);
      const endD = combineDateTime(s.date, s.end);
      if (endD <= startD) return res.status(400).json({ message: 'end must be after start' });
      
      // Check for conflicts with existing slots for the same staff
      const staffConflict = await Availability.findOne({
        staff: staffId,
        $or: [
          { start: { $lt: endD }, end: { $gt: startD } } // any overlap
        ]
      });
      if (staffConflict) {
        return res.status(400).json({ message: `This staff member already has an overlapping slot.start: ${s.start} end: ${s.end}` });
      }

      // Room conflict check
      if (s.room) {
        const roomExists = RoomModel.exists({ name: s.room });
        if (s.room && !roomExists) {
          throw new Error(`Room ${s.room} does not exist`);
        }
        const conflict = await Availability.exists({
          room: roomExists._id,
          start: { $lt: endD },
          end: { $gt: startD },
        });
        if (conflict) return res.status(409).json({ message: `Room has overlapping slot in provided range start: ${s.start} end: ${s.end} room: ${s.room}` });
      }
    }

    const docs = slots.map((s) => {
      const roomExists = RoomModel.exists({ name: s.room });
      if (s.room && !roomExists) {
        throw new Error(`Room ${s.room} does not exist`);
      }
      return {
        staff: staffId,
        room: roomExists._id || undefined,
        start: combineDateTime(s.date, s.start),
        end: combineDateTime(s.date, s.end),
        note: s.note || '',
      }
    });

    const created = await Availability.insertMany(docs, { ordered: true });
    res.status(201).json({ count: created.length, slots: created });
  } catch (err) {
    next(err);
  }
};

// PUBLIC: list staff free slots (filter by date or from/to); default future
export const listStaffFreeSlots = async (req, res, next) => {
  try {
    const { staffId } = req.params;
    const { date, from, to } = req.query;
    const q = { staff: staffId, isBooked: false };

    if (date) {
      const { start, end } = dayRange(date);
      q.start = { $gte: start };
      q.end = { $lte: end };
    } else if (from || to) {
      
      if (from) q.start = { ...(q.start || {}), $gte: timeStringToDate(from) };
      if (to) q.end = { ...(q.end || {}), $lte: timeStringToDate(to) };
      
      
    } else {
      q.end = { $gte: new Date() }; // future only
    }

    const slots = await Availability.find(q).populate('room').sort({ start: 1 });
    res.json(slots);
  } catch (err) { next(err); }
};

// STAFF/ADMIN: delete a slot (only if not booked)
export const deleteSlot = async (req, res, next) => {
  try {
    const slot = await Availability.findById(req.params.id);
    if (!slot) return res.status(404).json({ message: 'Slot not found' });

    const isOwner = String(slot.staff) === String(req.user.id);
    if (!(isOwner || req.user.role === 'Admin')) return res.status(403).json({ message: 'Forbidden' });

    if (slot.isBooked) return res.status(400).json({ message: 'Cannot delete a booked slot' });

    await slot.deleteOne();
    res.json({ message: 'Slot deleted' });
  } catch (err) { next(err); }
};
