import mongoose from "mongoose";









export const makeDBConnection = () => {
    // MongoDB connection
    mongoose
        .connect(process.env.MONGO_URI as string)
        .then(() => {
            console.log("Connected to MongoDB");
        })
        .catch((err: Error) => {
            console.error("MongoDB connection error:", err);
        });
};

