import express from 'express';
import { config } from 'dotenv';
import db from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import userRoutes from './routes/userRoutes.js';
import facultyRoutes from './routes/facultyRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import availabilityRoutes from './routes/availabilityRoutes.js';
import meetingRoutes from './routes/meetingRoutes.js';

config();
const app = express();
app.use(express.json());

db(process.env.MONGO_URI);

//display the log of routes middleware
app.use((req,res,next)=>{
  console.log(req.path,req.method);
  next();
})

//routes
app.use("/api/users", userRoutes);
app.use("/api/faculties", facultyRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/meetings", meetingRoutes);

//error url middleware
app.use(notFound);
app.use(errorHandler);

app.listen(process.env.PORT, "0.0.0.0",  () => {
  console.log(`server listening to the port : ${process.env.PORT}`);
})