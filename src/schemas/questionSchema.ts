import mongoose, { Schema } from "mongoose";
import { IndianDateTime } from "../utils/timeStamps";

const questionSchema = new mongoose.Schema(
    {
        subject_id: { type: Schema.Types.ObjectId, required: true },
        chapter_id: { type: Schema.Types.ObjectId, default: null },
        type: {
            type: String,
            enum: ["mcq", "fillblanks"],
            default: "mcq"
        },
        question: {
            type: String,
            required: true
        },
        options: [
            {
                // key: {
                //     type: String,
                //     enum: ["A", "B", "C", "D"],
                //     required: true
                // },
                text: {
                    type: String,
                    required: true
                },
                answerSts: { type: Boolean, required: true, default: false }
            }
        ],
        marks: {
            type: Number,
            default: 1
        },
        negativeMarks: {
            type: Number,
            default: 0
        },
        difficulty: {
            type: String,
            default: "easy",
            enum: ["easy", "medium", "hard"]
        },
        explanation: { type: String, default: "" },
        createdAt: { type: Date, default: IndianDateTime },
        updatedAt: { type: Date, default: IndianDateTime },
    }
);

const QuestionColln = mongoose.model("questions", questionSchema);

export default QuestionColln;


