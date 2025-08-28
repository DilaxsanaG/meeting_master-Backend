import Room from '../models/roomModel.js';

export const createRoom = async (req, res, next) => {
  try {
    const { name, location, capacity } = req.body;
    const existingRoom = await Room.findOne({ name});
    if (existingRoom) {
      return res.status(400).json({ message: 'Room already exists' });
    }
    const room = await Room.create({ name, location, capacity });
    res.status(201).json(room);
  } catch (err) { next(err); }
};

export const listRooms = async (req, res, next) => {
  try {
    const q = {};
    if (req.query.search) q.name = { $regex: req.query.search, $options: 'i' };
    const items = await Room.find(q).sort({ name: 1 });
    res.json(items);
  } catch (err) { next(err); }
};

export const getRoom = async (req, res, next) => {
  try {
    const item = await Room.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Room not found' });
    res.json(item);
  } catch (err) { next(err); }
};

export const updateRoom = async (req, res, next) => {
  try {
    const { name, location, capacity } = req.body;
    const existingRoom = await Room.findOne({ name, _id: { $ne: req.params.id } });
    if (existingRoom) {
      return res.status(400).json({ message: 'Room with this name already exists' });
    }
    const item = await Room.findByIdAndUpdate(
      req.params.id,
      { $set: { name, location, capacity } },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Room not found' });
    res.json(item);
  } catch (err) { next(err); }
};

export const deleteRoom = async (req, res, next) => {
  try {
    const item = await Room.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Room not found' });
    res.json({ message: 'Room deleted' });
  } catch (err) { next(err); }
};
