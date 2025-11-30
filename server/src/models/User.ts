import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
    username: string;
    password: string;
    name: string;
    avatar?: string;
    bio?: string;
    college?: string;
    major?: string;
    createdAt: Date;
    updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        username: { type: String, required: true, unique: true },
        password: { type: String, required: true },
        name: { type: String, required: true },
        avatar: { type: String },
        bio: { type: String },
        college: { type: String },
        major: { type: String },
    },
    { timestamps: true }
);

export default mongoose.model<IUser>("User", UserSchema);
