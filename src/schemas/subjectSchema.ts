import mongoose, { Schema } from "mongoose";
import { IndianDateTime } from "../utils/timeStamps";

const subjectSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, unique: true },
        civil_sub: { type: Number, default: 0 },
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


