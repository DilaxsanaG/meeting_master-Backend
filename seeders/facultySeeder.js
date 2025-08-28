import FacultyModel from "../models/facultyModel.js"; // Use ../ to go up one level

const seedFaculties = async () => {
  try {
    const deleteResult = await FacultyModel.deleteMany({});
    console.log(`Cleared ${deleteResult.deletedCount} faculties`);

    const faculties = [
      {
        name: "Faculty of Computing",
        code: "FOC"
      },
      {
        name: "Faculty of Engineering",
        code: "FOE"
      },
      {
        name: "Faculty of Business",
        code: "FOB"
      },
      {
        name: "Faculty of Science",
        code: "FOS"
      },
    ]

    const createdFaculties = await FacultyModel.insertMany(faculties);
    console.log(`${createdFaculties.length} faculties seeded successfully`);

    return createdFaculties;

  } catch (error) {
    console.error('Error seeding faculties:', error);
    throw error;
  }
};


export default seedFaculties;