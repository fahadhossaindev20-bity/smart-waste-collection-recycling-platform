import { Router, Response } from "express";
import Area from "../models/Area";
import CollectionRequest from "../models/CollectionRequest";
import { authenticate, authorize, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", async (_req, res: Response) => {
  try {
    const areas = await Area.find().sort({ name: 1 });
    res.json(areas);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/active", async (_req, res: Response) => {
  try {
    const areas = await Area.find({ isActive: true }).sort({ name: 1 });
    res.json(areas);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const { name, city, description, isActive } = req.body;
    const area = await Area.create({ name, city, description, isActive });
    res.status(201).json({ message: "Area created", area });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const area = await Area.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!area) return res.status(404).json({ error: "Area not found" });
    res.json({ message: "Area updated", area });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/:id", authenticate, authorize("admin"), async (req: AuthRequest, res: Response) => {
  try {
    const usedInRequests = await CollectionRequest.findOne({ area: req.params.id });
    if (usedInRequests) {
      await Area.findByIdAndUpdate(req.params.id, { isActive: false });
      return res.json({ message: "Area deactivated (has existing records)" });
    }
    await Area.findByIdAndDelete(req.params.id);
    res.json({ message: "Area deleted" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
