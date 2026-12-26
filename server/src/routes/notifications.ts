import { Router, Response } from "express";
import Notification from "../models/Notification";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { page = "1", limit = "20", unreadOnly } = req.query;
    const query: any = { user: req.userId };
    if (unreadOnly === "true") query.isRead = false;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ user: req.userId, isRead: false });
    const notifications = await Notification.find(query)
      .sort("-createdAt")
      .skip(skip)
      .limit(parseInt(limit as string));

    res.json({ notifications, total, unreadCount, page: parseInt(page as string), pages: Math.ceil(total / parseInt(limit as string)) });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id/read", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await Notification.findOneAndUpdate({ _id: req.params.id, user: req.userId }, { isRead: true });
    res.json({ message: "Notification marked as read" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/read-all", authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await Notification.updateMany({ user: req.userId, isRead: false }, { isRead: true });
    res.json({ message: "All notifications marked as read" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
