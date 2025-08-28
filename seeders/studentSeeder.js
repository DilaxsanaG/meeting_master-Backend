import UserModel from "../models/userModel.js";
import StudentModel from "../models/studentModel.js";

const seedStudents = async () => {
  try {
    // Clear existing students (optional)
    await StudentModel.deleteMany({});
    console.log('Existing students cleared');

    // Get all student users
    const studentUsers = await UserModel.find({ position: 'student' });
    
    if (studentUsers.length === 0) {
      throw new Error('No student users found. Please seed users first.');
    }

    const students = [
      {
        userId: studentUsers[0]._id,
        studentId: 'STU001',
        intake: '2021 - June',
        degree: 'BSc in Computer Science',
      },
      // {
      //   userId: studentUsers[1]._id,
      //   studentId: 'STU002',
      //   intake: '2024-01',
      //   degree: 'BSc in Information Technology',
      //   status: 'active'
      // },
      // {
      //   userId: studentUsers[2]._id,
      //   studentId: 'STU003',
      //   intake: '2024-02',
      //   degree: 'BSc in Software Engineering',
      //   status: 'active'
      // }
    ];

    const createdStudents = await StudentModel.insertMany(students);
    console.log(`${createdStudents.length} students seeded successfully`);

    return createdStudents;

  } catch (error) {
    console.error('Error seeding students:', error);
    throw error;
  }
};

export default seedStudents;