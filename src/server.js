import express from "express";
import cors from "cors";
import "dotenv/config";
import connectDB from "./config/db.js";
import initializeFirebase from "./config/firebase.js";
import cloudinary from "./config/cloudinary.js";
import authRoutes from "./routes/authRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import { nanoid } from "nanoid";

const app = express();
const PORT = process.env.PORT || 7000;

// Initialize Firebase
initializeFirebase();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(cors());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);

// Cloudinary upload URL route
app.post("/upload-image", async (req, res) => {
  try {
    const { image } = req.body; // Base64 image string

    const uploadResponse = await cloudinary.uploader.upload(image, {
      upload_preset: 'blog_images' // Create this upload preset in your Cloudinary dashboard
    });

    res.status(200).json({ 
      url: uploadResponse.secure_url,
      public_id: uploadResponse.public_id 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to upload image" });
  }
});

// Optional: Add image deletion route
app.delete("/delete-image", async (req, res) => {
  try {
    const { public_id } = req.body;
    
    const deleteResponse = await cloudinary.uploader.destroy(public_id);
    
    res.status(200).json({ message: "Image deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete image" });
  }
});

// Update the upload route
app.post("/get-upload-url", async (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({ error: "No image provided" });
    }

    const uploadResponse = await cloudinary.uploader.upload(image, {
      folder: 'blog_images', // Optional: organize uploads in a folder
      resource_type: 'auto'
    });

    res.status(200).json({ 
      uploadURL: uploadResponse.secure_url
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
}); 