import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

const generateToken = (userId: string, role: string) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
};

router.post("/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      phone,
      role: "customer",
      password: hashedPassword,
    });

    const token = generateToken(user._id.toString(), user.role);

    res.status(201).json({
      message: "Registration successful",
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, image: user.image },
      token,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Registration failed" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: "Account is deactivated" });
    }

    const isMatch = await bcrypt.compare(password, (user as any).password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = generateToken(user._id.toString(), user.role);

    res.json({
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, image: user.image },
      token,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Login failed" });
  }
});

router.post("/google", async (req: Request, res: Response) => {
  try {
    const { name, email, image } = req.body;

    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: name || email.split("@")[0],
        email,
        image,
        role: "customer",
        emailVerified: true,
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ error: "Account is deactivated" });
    }

    const token = generateToken(user._id.toString(), user.role);

    res.json({
      message: "Login successful",
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, image: user.image },
      token,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Google login failed" });
  }
});

router.get("/me", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = req.user;
    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, image: user.image },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/profile", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { name, phone, image } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { name, phone, image },
      { new: true, runValidators: true }
    );
    res.json({
      message: "Profile updated",
      user: { id: user!._id, name: user!.name, email: user!.email, role: user!.role, phone: user!.phone, image: user!.image },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
