import mongoose from 'mongoose';
import { IndianDateTime } from "../utils/timeStamps";


const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    is_admin: { type: Number, default: 0 },//0-no civil, 1-only civil, 2-all
    name: { type: String, required: true },
    pswd: { type: String, required: true },
    mobile: { type: String, default: '' },
    otp: { type: String, default: '' },
    createdAt: { type: Date, default: IndianDateTime },
    updatedAt: { type: Date, default: IndianDateTime }
  }
);

const UserColln = mongoose.model("user_datas", userSchema);

export default UserColln;


