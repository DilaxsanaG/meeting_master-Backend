import bcrypt from "bcryptjs";
//Sample User Logins
const users = [
  {
    name: "Admin User",
    email: "admin@gmail.com",
    password: bcrypt.hashSync("1234", 10),
    username: "admin",
    contact: "0772923451",
    studentId: "2020/CS/1234",
    // faculty: "FOC",
    intake: "2020 - January",
    degree: "BSc in Computer Science",
    role: "admin",
    isAdmin: true,
  },
  
];

export default users;