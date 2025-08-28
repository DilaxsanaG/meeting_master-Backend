import mongoose from 'mongoose';


const facultySchema = new mongoose.Schema(
{
name: { type: String, required: true, unique: true, trim: true },
code: { type: String, trim: true, unique: true, sparse: true }, 
},
{ timestamps: true }
);


export default mongoose.model('Faculty', facultySchema);