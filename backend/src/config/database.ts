import mongoose from "mongoose";
import { env } from "./env";

export const connectDatabase = async (): Promise<void> => {
  await mongoose.connect(env.mongoUri);
  // Keep logs concise but explicit for easier debugging in assignment review.
  console.log("Database connected");
};
