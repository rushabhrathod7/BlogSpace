import mongoose from "mongoose";
import "dotenv/config";

const connectDB = () => {
  mongoose.connect(process.env.DB_LOCATION, {
    autoIndex: true,
  });
};

export default connectDB; 