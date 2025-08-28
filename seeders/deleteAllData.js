
import UserModel from '../models/userModel.js';
import StudentModel from '../models/studentModel.js';
import FacultyModel from '../models/facultyModel.js';
import RoomModel from '../models/roomModel.js';


export default async deleteAllData => {
  try {
    console.log('🚨 Starting deletion of all data...');

    // Delete all data in the collections
    const usersDeleted = await UserModel.deleteMany({});
    const studentsDeleted = await StudentModel.deleteMany({});
    const facultiesDeleted = await FacultyModel.deleteMany({});
    const roomsDeleted = await RoomModel.deleteMany({});

    console.log(`Users deleted: ${usersDeleted.deletedCount}`);
    console.log(`Students deleted: ${studentsDeleted.deletedCount}`);
    console.log(`Faculties deleted: ${facultiesDeleted.deletedCount}`);
    console.log(`Rooms deleted: ${roomsDeleted.deletedCount}`);

    return {
      usersDeleted: usersDeleted.deletedCount,
      studentsDeleted: studentsDeleted.deletedCount,
      facultiesDeleted: facultiesDeleted.deletedCount,
      roomsDeleted: roomsDeleted.deletedCount
    };
  } catch (error) {
    console.error('Error deleting all data:', error);
    throw error;
  }
}