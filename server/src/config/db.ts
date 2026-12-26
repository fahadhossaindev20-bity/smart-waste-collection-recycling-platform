import mongoose from "mongoose";

let cached = (global as any)._mongoose as { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } | undefined;
if (!cached) {
  cached = (global as any)._mongoose = { conn: null, promise: null };
}

export const connectDB = async (): Promise<void> => {
  if (cached!.conn) return;
  if (!cached!.promise) {
    cached!.promise = mongoose.connect(process.env.MONGODB_URI as string).then((m) => {
      console.log(`MongoDB Connected: ${m.connection.host}`);
      return m;
    });
  }
  try {
    cached!.conn = await cached!.promise;
  } catch (error) {
    cached!.promise = null;
    console.error("MongoDB connection error:", error);
    throw error;
  }
};
