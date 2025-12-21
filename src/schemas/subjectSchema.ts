import mongoose, { Schema } from "mongoose";
import { IndianDateTime } from "../utils/timeStamps";

const subjectSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        chapters: [
            {
                chap_name: { type: String, required: true }
            }
        ],
        createdAt: { type: Date, default: IndianDateTime },
        updatedAt: { type: Date, default: IndianDateTime },
    }
);

const subjectsColln = mongoose.model("subjects", subjectSchema);

export default subjectsColln;


