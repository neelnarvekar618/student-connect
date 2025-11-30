import mongoose, { Schema, Document } from "mongoose";

export interface IMessage extends Document {
    content: string;
    chatId: mongoose.Types.ObjectId;
    senderId: mongoose.Types.ObjectId;
    createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
    {
        content: { type: String, required: true },
        chatId: { type: Schema.Types.ObjectId, ref: "Chat", required: true },
        senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: true }
);

export default mongoose.model<IMessage>("Message", MessageSchema);
