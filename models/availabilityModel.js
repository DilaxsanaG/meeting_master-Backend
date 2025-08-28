import mongoose from "mongoose";

const availabilitySchema = new mongoose.Schema(
  {
    staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' }, // optional (for physical meetings)
    start: { type: Date, required: true },
    end: { type: Date, required: true },
    isBooked: { type: Boolean, default: false, index: true },
    note: { type: String, trim: true },
  },
  { timestamps: true }
);

availabilitySchema.pre('save', function (next) {
  if (this.end <= this.start) return next(new Error('Availability end must be after start'));
  next();
});

// Prevent exact-duplicate slots for the same staff (room included to avoid duplicates)
availabilitySchema.index({ staff: 1, start: 1, end: 1, room: 1 }, { unique: true });

// Fast lookups by room/time for conflict checks
availabilitySchema.index({ room: 1, start: 1, end: 1 });

export default mongoose.model("Availability", availabilitySchema);
