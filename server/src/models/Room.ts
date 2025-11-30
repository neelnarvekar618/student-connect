import mongoose, { Schema, Document } from "mongoose";

export interface IRoom extends Document {
    name: string;
    description?: string;
    isPrivate: boolean;
    creatorId: mongoose.Types.ObjectId;
    members: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const RoomSchema = new Schema<IRoom>(
    {
        name: { type: String, required: true },
        description: { type: String },
        isPrivate: { type: Boolean, default: false },
        creatorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        members: [{ type: Schema.Types.ObjectId, ref: "User" }],
    },
    { timestamps: true }
);

export default mongoose.model<IRoom>("Room", RoomSchema);
