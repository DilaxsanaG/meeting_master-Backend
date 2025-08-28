import mongoose from 'mongoose';
import Availability from '../models/availabilityModel.js';
import Meeting from '../models/meetingModel.js';

// STUDENT: book a meeting for a given slot (atomic)
export const book = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { slotId, reason } = req.body;
    const studentId = req.user.id;
    // if (req.user.role !== 'Student') return res.status(403).json({ message: 'Only students can book' });

    const slot = await Availability.findById(slotId).session(session);
    if (!slot) throw new Error('Slot not found');
    if (slot.isBooked) throw new Error('Slot already booked');

    // Mark booked atomically and create meeting
    slot.isBooked = true;
    await slot.save({ session });

    const [meeting] = await Meeting.create(
      [
        {
          staff: slot.staff,
          student: studentId,
          slot: slot._id,
          reason: reason || '',
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.status(201).json(meeting);
  } catch (err) {
    await session.abortTransaction();
    next(err);
  } finally {
    session.endSession();
  }
};

// STUDENT: list my meetings
export const listForStudent = async (req, res, next) => {
  try {
    const studentId = req.query.studentId || req.user.id;
    if (req.user.role !== 'Admin' && String(studentId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const meetings = await Meeting.find({ student: studentId })
      .populate({ path: 'slot', populate: { path: 'room' } })
      .populate('staff', 'name email')
      .sort({ createdAt: -1 });
    res.json(meetings);
  } catch (err) { next(err); }
};

// STAFF: list my meetings
export const listForStaff = async (req, res, next) => {
  try {
    const staffId = req.query.staffId || req.user.id;
    if (req.user.role !== 'Admin' && String(staffId) !== String(req.user.id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    const meetings = await Meeting.find({ staff: staffId })
      .populate({ path: 'slot', populate: { path: 'room' } })
      .populate('student', 'name email')
      .sort({ 'slot.start': 1 });
    res.json(meetings);
  } catch (err) { next(err); }
};

// ADMIN/STUDENT/STAFF: cancel meeting (free the slot)
export const cancel = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const meeting = await Meeting.findById(req.params.id).session(session);
    if (!meeting) return res.status(404).json({ message: 'Meeting not found' });

    const isStudent = String(meeting.student) === String(req.user.id);
    const isStaff = String(meeting.staff) === String(req.user.id);
    if (!(req.user.role === 'Admin' || isStudent || isStaff)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    meeting.status = 'Cancelled';
    await meeting.save({ session });

    const slot = await Availability.findById(meeting.slot).session(session);
    if (slot) {
      slot.isBooked = false;
      await slot.save({ session });
    }

    await session.commitTransaction();
    res.json({ message: 'Meeting cancelled' });
  } catch (err) {
    await session.abortTransaction();
    next(err);
  } finally {
    session.endSession();
  }
};
