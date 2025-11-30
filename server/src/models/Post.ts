import mongoose, { Schema, Document } from "mongoose";

export interface IPost extends Document {
    content: string;
    imageUrl?: string;
    userId: mongoose.Types.ObjectId;
    likes: number;
    comments: number;
    createdAt: Date;
    updatedAt: Date;
}

const PostSchema = new Schema<IPost>(
    {
        content: { type: String, required: true },
        imageUrl: { type: String },
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
        likes: { type: Number, default: 0 },
        comments: { type: Number, default: 0 },
    },
    { timestamps: true }
);

export default mongoose.model<IPost>("Post", PostSchema);
