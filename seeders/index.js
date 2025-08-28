import mongoose from 'mongoose';

import seedFaculties from './facultySeeder.js';
import seedUsers from './userSeeder.js';
import seedStudents from './studentSeeder.js';
import seedRooms from './roomSeeder.js';
import deleteAllData from './deleteAllData.js';
import { config } from "dotenv";
import db from '../config/db.js'

config();

await db(process.env.MONGO_URI);

const seedAll = async () => {
  try {
    // Connect to MongoDB

    // Seed in order: Faculties → Users → Students
    console.log('Starting seeding process...');
    
    console.log('\n1. Seeding faculties...');
    const faculties = await seedFaculties();
    
    console.log('\n2. Seeding users...');
    const users = await seedUsers();
    
    console.log('\n3. Seeding students...');
    const students = await seedStudents();

    console.log('\n3. Seeding rooms...');
    const rooms = await seedRooms();

    console.log('\n✅ Seeding completed successfully!');
    console.log(`📊 Summary:`);
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Students: ${students.length}`);
    console.log(`   - Faculties: ${faculties.length}`);
    console.log(`   - Rooms: ${rooms.length}`);

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

const deleteAll = async () => {
  try {
    const result = await deleteAllData();
    
    console.log('✅ All data deleted successfully!');
    console.log('📊 Deletion summary:');
    console.log(`   - Users deleted: ${result.usersDeleted}`);
    console.log(`   - Students deleted: ${result.studentsDeleted}`);
    console.log(`   - Faculties deleted: ${result.facultiesDeleted}`);
    console.log(`   - Rooms deleted: ${result.roomsDeleted}`);

  } catch (error) {
    console.error('❌ Deletion failed:', error);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run if called directly
if (process.argv[2] === '-d') {
  deleteAll()
} else {
  seedAll()
}


// export { seedAll, deleteAll, seedFaculties, seedUsers, seedStudents };