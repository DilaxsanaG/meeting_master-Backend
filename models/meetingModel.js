import mongoose from 'mongoose';


const meetingSchema = new mongoose.Schema(
{
staff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
slot: { type: mongoose.Schema.Types.ObjectId, ref: 'Availability', required: true, unique: true },
reason: { type: String, trim: true },
status: { type: String, enum: ['Scheduled', 'Completed', 'Cancelled'], default: 'Scheduled', index: true },
},
{ timestamps: true }
);


// Helpful compound index for listing schedules quickly
meetingSchema.index({ staff: 1, 'slot': 1 });
meetingSchema.index({ student: 1, createdAt: -1 });


export default mongoose.model('Meeting', meetingSchema);