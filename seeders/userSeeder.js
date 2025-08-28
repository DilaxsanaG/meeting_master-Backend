
import UserModel from "../models/userModel.js";
import FacultyModel from "../models/facultyModel.js";
import bcrypt from "bcryptjs";

const seedUsers = async () => {
  try {
    // Clear existing users (optional - be careful in production)
    await UserModel.deleteMany({});
    console.log('Existing users cleared');

    // Get faculty references
    const faculties = await FacultyModel.find({});
    if (faculties.length === 0) {
      throw new Error('No faculties found. Please seed faculties first.');
    }

    const users = [
      // Admin user
      {
        username: 'admin',
        email: 'admin@gmail.com',
        password: await bcrypt.hash('admin123', 12),
        name: 'System Administrator',
        faculty: faculties[0]._id, // Assign to first faculty
        contact: '0772923451',
        position: 'admin',
        role: 'Admin',
        isAdmin: true
      },

      // Student users
      {
        username: 'john2024',
        email: 'john.doe@student.university.edu',
        password: await bcrypt.hash('student123', 12),
        name: 'John Doe',
        faculty: faculties[0]._id,
        contact: '0723456780',
        position: 'student'
      },
      // {
      //   username: 'jane2024',
      //   email: 'jane.smith@student.university.edu',
      //   password: await bcrypt.hash('student123', 12),
      //   name: 'Jane Smith',
      //   faculty: faculties[1] ? faculties[1]._id : faculties[0]._id,
      //   contact: '+94123456781',
      //   position: 'student'
      // },
      // {
      //   username: 'bob2024',
      //   email: 'bob.wilson@student.university.edu',
      //   password: await bcrypt.hash('student123', 12),
      //   name: 'Bob Wilson',
      //   faculty: faculties[2] ? faculties[2]._id : faculties[0]._id,
      //   contact: '+94123456782',
      //   position: 'student'
      // },

      // Teacher users
      {
        username: 'dr_smith',
        email: 'smith@university.edu',
        password: await bcrypt.hash('teacher123', 12),
        name: 'Dr. Sarah Smith',
        faculty: faculties[0]._id,
        contact: '0712345678',
        position: 'lecturer',
        role: 'Staff'
      },
      // {
      //   username: 'prof_johnson',
      //   email: 'johnson@university.edu',
      //   password: await bcrypt.hash('teacher123', 12),
      //   name: 'Prof. Michael Johnson',
      //   faculty: faculties[1] ? faculties[1]._id : faculties[0]._id,
      //   contact: '+94123456784',
      //   position: 'teacher'
      // }
    ];

    const createdUsers = await UserModel.insertMany(users);
    console.log(`${createdUsers.length} users seeded successfully`);

    return createdUsers;

  } catch (error) {
    console.error('Error seeding users:', error);
    throw error;
  }
};

export default seedUsers;