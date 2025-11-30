import mongoose, { Schema, Document } from "mongoose";

export interface IChat extends Document {
    participants: mongoose.Types.ObjectId[];
    createdAt: Date;
    updatedAt: Date;
}

const ChatSchema = new Schema<IChat>(
    {
        participants: [{ type: Schema.Types.ObjectId, ref: "User", required: true }],
    },
    { timestamps: true }
);

export default mongoose.model<IChat>("Chat", ChatSchema);
