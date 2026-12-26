import { Router, Response } from "express";
import multer from "multer";
import cloudinary from "../config/cloudinary";
import { authenticate, AuthRequest } from "../middleware/auth";
import fs from "fs";
import os from "os";
import path from "path";

const router = Router();

const uploadsDir = path.join(os.tmpdir(), "wastewise-uploads");
try { if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true }); } catch {}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const fileFilter = (_req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed"), false);
  }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

router.post("/", authenticate, upload.single("image"), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No image file provided" });

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "wastewise",
      transformation: [{ width: 800, height: 800, crop: "limit" }],
    });

    fs.unlinkSync(req.file.path);

    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (error: any) {
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: error.message || "Upload failed" });
  }
});

export default router;
