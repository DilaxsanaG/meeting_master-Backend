import RoomModel from "../models/roomModel.js";

const seedFaculties = async () => {
  try {
    const deleteResult = await RoomModel.deleteMany({});
    console.log(`Cleared ${deleteResult.deletedCount} faculties`);

    const faculties = [
      {
        "name": "Main Building, A304",
        "location": "Main Building",
        "capacity": 50
      },
  
    ]

    const createdFaculties = await RoomModel.insertMany(faculties);
    console.log(`${createdFaculties.length} rooms seeded successfully`);

    return createdFaculties;

  } catch (error) {
    console.error('Error seeding rooms:', error);
    throw error;
  }
};


export default seedFaculties;