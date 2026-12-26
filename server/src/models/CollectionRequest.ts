import mongoose, { Schema, Document, Types } from "mongoose";

export interface IWasteItem {
  category: Types.ObjectId;
  categoryName: string;
  estimatedWeight: number;
  actualWeight?: number;
  pricePerKg: number;
  description?: string;
  image?: string;
}

export interface IRecyclingInfo {
  category: Types.ObjectId;
  categoryName: string;
  actualWeight: number;
  recyclableWeight: number;
  nonRecyclableWeight: number;
  recyclingCenter?: string;
  processingNotes?: string;
  status: "PENDING" | "PROCESSED";
}

export interface ICollectionRequest extends Document {
  requestNumber: string;
  customer: Types.ObjectId;
  operator?: Types.ObjectId;
  wasteItems: IWasteItem[];
  pickupAddress: string;
  area: Types.ObjectId;
  areaName: string;
  preferredDate: Date;
  preferredTimeSlot: string;
  scheduledDate?: Date;
  scheduledTimeSlot?: string;
  collectionDate?: Date;
  collectionProofImage?: string;
  collectionNotes?: string;
  additionalInstructions?: string;
  estimatedFee: number;
  finalFee?: number;
  status: string;
  paymentStatus: string;
  rejectionReason?: string;
  recyclingInfo: IRecyclingInfo[];
  createdAt: Date;
  updatedAt: Date;
}

const wasteItemSchema = new Schema<IWasteItem>({
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  categoryName: { type: String, required: true },
  estimatedWeight: { type: Number, required: true, min: 0 },
  actualWeight: { type: Number, min: 0 },
  pricePerKg: { type: Number, required: true, min: 0 },
  description: { type: String },
  image: { type: String },
});

const recyclingInfoSchema = new Schema<IRecyclingInfo>({
  category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  categoryName: { type: String, required: true },
  actualWeight: { type: Number, required: true, min: 0 },
  recyclableWeight: { type: Number, required: true, min: 0 },
  nonRecyclableWeight: { type: Number, required: true, min: 0 },
  recyclingCenter: { type: String },
  processingNotes: { type: String },
  status: { type: String, enum: ["PENDING", "PROCESSED"], default: "PENDING" },
});

const collectionRequestSchema = new Schema<ICollectionRequest>(
  {
    requestNumber: { type: String, required: true, unique: true },
    customer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    operator: { type: Schema.Types.ObjectId, ref: "User" },
    wasteItems: [wasteItemSchema],
    pickupAddress: { type: String, required: true },
    area: { type: Schema.Types.ObjectId, ref: "Area", required: true },
    areaName: { type: String, required: true },
    preferredDate: { type: Date, required: true },
    preferredTimeSlot: { type: String, required: true },
    scheduledDate: { type: Date },
    scheduledTimeSlot: { type: String },
    collectionDate: { type: Date },
    collectionProofImage: { type: String },
    collectionNotes: { type: String },
    additionalInstructions: { type: String },
    estimatedFee: { type: Number, required: true, min: 0 },
    finalFee: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ["REQUESTED", "APPROVED", "REJECTED", "SCHEDULED", "COLLECTED", "AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"],
      default: "REQUESTED",
    },
    paymentStatus: {
      type: String,
      enum: ["UNPAID", "PENDING", "PAID", "FAILED"],
      default: "UNPAID",
    },
    rejectionReason: { type: String },
    recyclingInfo: [recyclingInfoSchema],
  },
  { timestamps: true }
);

collectionRequestSchema.index({ requestNumber: 1 });
collectionRequestSchema.index({ customer: 1 });
collectionRequestSchema.index({ operator: 1 });
collectionRequestSchema.index({ status: 1 });
collectionRequestSchema.index({ paymentStatus: 1 });

export default mongoose.model<ICollectionRequest>("CollectionRequest", collectionRequestSchema);
