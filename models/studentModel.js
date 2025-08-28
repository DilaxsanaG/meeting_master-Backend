import mongoose from "mongoose"

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    unique: true,
    ref: "User",

  },
  studentId: {
    type: String,
    required: [true, 'studentId cannot be null'],
    unique: true,
    trim: true,
  },
  intake: {
    type: String,
    required: [true, "intake cannot be null"],
    validate: {
      validator: function (v) {
        return /^\d{4} - (January|February|March|April|May|June|July|August|September|October|November|December)$/.test(v);
      },
      message: props => `${props.value} is not a valid intake. Use format 'YYYY - Month'.`
    }
  },
  degree: {
    type: String,
    required: [true, 'degree cannot be null'],
    trim: true,
  },

}, { timestamps: true })  // automatically create the created time and end time when using timestamps true

// Index for better performance
// studentSchema.index({ userId: 1 });


const StudentModel = mongoose.model('Student', studentSchema)

export default StudentModel