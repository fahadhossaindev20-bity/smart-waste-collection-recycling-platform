import mongoose, { Schema, Document, Types } from "mongoose";

export interface INotification extends Document {
  user: Types.ObjectId;
  title: string;
  message: string;
  type: string;
  relatedRequest?: Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: [
        "NEW_REQUEST", "REQUEST_APPROVED", "REQUEST_REJECTED",
        "PICKUP_SCHEDULED", "WASTE_COLLECTED", "PAYMENT_REQUIRED",
        "PAYMENT_COMPLETED", "RECYCLING_COMPLETED", "REQUEST_CANCELLED",
        "OPERATOR_ASSIGNED", "GENERAL",
      ],
      default: "GENERAL",
    },
    relatedRequest: { type: Schema.Types.ObjectId, ref: "CollectionRequest" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1 });

export default mongoose.model<INotification>("Notification", notificationSchema);
