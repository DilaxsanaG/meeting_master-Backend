import mongoose from "mongoose"
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'name cannot be null'],
    trim: true,
  },
  username: {
    type: String,
    required: [true, 'user name cannot be null'],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'email cannot be null'],
    unique: true,
    trim: true,
  },
  // faculty: {
  //   type: String,
  //   required: [true, "faculty cannot be null"],
  //   enum: {
  //     values: ["FOC", "FOB", "FOS", "FOE"],
  //     message: "{VALUE} is not a valid faculty. Allowed values: FOC, FOB, FOS, FOE.",
  //   },
  // },
  faculty: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Faculty",
    default: null, // allow null for users without a faculty
  },
  position: {
    type: String,
    required: [true, "position cannot be null"],
    enum: {
      values: ["student", "lecturer", "admin", "professor"],
      message: "{VALUE} is not a valid position. Allowed values: student, lecturer, professor, admin.",
    },
    default: "student"
  },
  contact: {
    type: String, // store as string to preserve leading zeros
    required: [true, "contact cannot be null"],
    trim: true,
    validate: {
      validator: function (v) {
        return /^07\d{8}$/.test(v);
        // ^07 → must start with 07
        // \d{8} → must have exactly 8 more digits (total 10)
      },
      message: props => `${props.value} is not a valid contact number. It must be 10 digits and start with 07.`,
    },
  },
  password: {
    type: String,
    required: [true, 'password cannot be null'],
    trim: true,
  },
  role: {
    type: String,
    required: [true, "role cannot be null"],
    enum: {
      values: ["Staff", "Admin", "Student"],
      message: "{VALUE} is not a valid role. Allowed values: Staff, Admin, Student.",
    },
    default: "Student", // default role is user
  },
  isAdmin: {
    type: Boolean,
    required: true,
    default: false,
  },
}, { timestamps: true })  // automatically create the created time and end time when using timestamps true

// Virtual for student data
userSchema.virtual('student', {
  ref: 'Student',
  localField: '_id',
  foreignField: 'userId',
  justOne: true // Crucial for one-to-one relationship
});

// Method to compare entered password with hashed password
userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compareSync(enteredPassword, this.password);
}

// Pre-save middleware to hash the password before saving
userSchema.pre('save', async function (next) {
  // If the password field is not modified, proceed to the next middleware
  if (!this.isModified('password')) {
    return next();
  }

  // Generate a salt and hash the password
  const salt = bcrypt.genSaltSync(10);
  this.password = bcrypt.hashSync(this.password, salt);
});

const UserModel = mongoose.model('User', userSchema)

export default UserModel