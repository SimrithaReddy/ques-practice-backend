import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import fileUpload from "express-fileupload";
import allRoutes from "./route";


dotenv.config();

const app = express();

// Middleware
// app.use(cors({
//   origin: '*',             // allow all origins
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
//   allowedHeaders: '*',     // allow all headers
// }));
app.options('*', cors()); // allow preflight for all routes

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ limit: "25mb", extended: true }));

app.use(
  fileUpload({
    useTempFiles: true
  })
);

// CORS headers
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});

// Test route
app.get("/", async (req: Request, res: Response) => {
  try {
    res.json({ jj: "hh" });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});
app.use("/", allRoutes);


// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI as string)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((err: Error) => {
    console.error("MongoDB connection error:", err);
  });

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
