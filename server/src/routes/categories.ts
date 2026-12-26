import { Router, Response } from "express";
import Category from "../models/Category";
import CollectionRequest from "../models/CollectionRequest";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", async (_req, res: Response) => {
  try {
    const categories = await Category.find().sort({ createdAt: -1 });
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/active", async (_req, res: Response) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json(categories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:id", async (req, res: Response) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json(category);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, image, pricePerKg, examples, isActive } = req.body;
    const category = await Category.create({ name, description, image, pricePerKg, examples, isActive });
    res.status(201).json({ message: "Category created", category });
  } catch (error: any) {
    if (error.code === 11000) return res.status(400).json({ error: "Category name already exists" });
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, image, pricePerKg, examples, isActive } = req.body;
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { name, description, image, pricePerKg, examples, isActive },
      { new: true, runValidators: true }
    );
    if (!category) return res.status(404).json({ error: "Category not found" });
    res.json({ message: "Category updated", category });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const usedInRequests = await CollectionRequest.findOne({ "wasteItems.category": req.params.id });
    if (usedInRequests) {
      await Category.findByIdAndUpdate(req.params.id, { isActive: false });
      return res.json({ message: "Category deactivated (has existing records)" });
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
