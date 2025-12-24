import mongoose, { Schema } from 'mongoose';
import { IndianDateTime } from "../utils/timeStamps";


const userTestResponseSchema = new mongoose.Schema(
    {
        user_id: { type: Schema.Types.ObjectId, required: true },
        test_name: { type: String, required: true },
        subject_id: { type: Schema.Types.ObjectId, required: true },
        chapter_id: { type: Schema.Types.ObjectId, default: null },
        ttl_test_marks: { type: Number, default: 1 },
        ttl_user_achieved_marks: { type: Number, default: 1 },
        submission_sts: { type: Number, default: 1 },//1-Not Submitted, 2-Submitted
        crct_ques_count: { type: Number, default: 0 },
        wrng_ques_count: { type: Number, default: 0 },
        notAttempted_ques_count: { type: Number, default: 0 },
        response_sheet: [
            {
                ques_id: { type: Schema.Types.ObjectId, required: true },
                ques_seq: { type: Number, required: true },
                choosen_option_ids: [{ type: Schema.Types.ObjectId }],
                marks: { type: Number, default: 1 },
                received_marks: { type: Number, default: 0 },
                res_sts: { type: Number, default: 1 },//1-Correct, 2-Wrong, 3-Not Attempted
                time_duration: { type: Number, default: 0 },//in seconds
            }
        ],
        createdAt: { type: Date, default: IndianDateTime },
        updatedAt: { type: Date, default: IndianDateTime }
    }
);

const UserTestResponseColln = mongoose.model("user_test_responses", userTestResponseSchema);

export default UserTestResponseColln;


