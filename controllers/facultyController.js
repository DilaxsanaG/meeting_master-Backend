import Faculty from '../models/facultyModel.js';


export const createFaculty = async (req, res, next) => {
  try {
    const { name, code } = req.body;
    const faculty = await Faculty.create({ name, code });
    res.status(201).json(faculty);
  } catch (err) { next(err); }
};


export const getFaculties = async (req, res, next) => {
  try {
    const q = {};
    if (req.query.search) q.name = { $regex: req.query.search, $options: 'i' };
    const items = await Faculty.find(q).sort({ name: 1 });
    res.json(items);
  } catch (err) { next(err); }
};


export const getFaculty = async (req, res, next) => {
  try {
    const item = await Faculty.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Faculty not found' });
    res.json(item);
  } catch (err) { next(err); }
};


export const updateFaculty = async (req, res, next) => {
  try {
    const { name, code } = req.body;
    const item = await Faculty.findByIdAndUpdate(
      req.params.id,
      { $set: { name, code } },
      { new: true, runValidators: true }
    );
    if (!item) return res.status(404).json({ message: 'Faculty not found' });
    res.json(item);
  } catch (err) { next(err); }
};


export const deleteFaculty = async (req, res, next) => {
  try {
    const item = await Faculty.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Faculty not found' });
    res.json({ message: 'Faculty deleted' });
  } catch (err) { next(err); }
};