import mongoose, { Schema, Document, Types } from "mongoose";

export interface IPayment extends Document {
  collectionRequest: Types.ObjectId;
  requestNumber: string;
  customer: Types.ObjectId;
  amount: number;
  currency: string;
  paymentMethod: string;
  transactionId: string;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  status: "PENDING" | "PAID" | "FAILED" | "CANCELLED";
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    collectionRequest: { type: Schema.Types.ObjectId, ref: "CollectionRequest", required: true },
    requestNumber: { type: String, required: true },
    customer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "usd" },
    paymentMethod: { type: String, default: "stripe" },
    transactionId: { type: String, required: true, unique: true },
    stripeSessionId: { type: String },
    stripePaymentIntentId: { type: String },
    status: { type: String, enum: ["PENDING", "PAID", "FAILED", "CANCELLED"], default: "PENDING" },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

paymentSchema.index({ collectionRequest: 1 });
paymentSchema.index({ customer: 1 });
paymentSchema.index({ transactionId: 1 });

export default mongoose.model<IPayment>("Payment", paymentSchema);
