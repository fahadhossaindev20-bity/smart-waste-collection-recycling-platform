import Notification from "../models/Notification";

export const createNotification = async (
  userId: string,
  title: string,
  message: string,
  type: string,
  relatedRequest?: string
) => {
  try {
    await Notification.create({
      user: userId,
      title,
      message,
      type,
      relatedRequest,
    });
  } catch (error) {
    console.error("Failed to create notification:", error);
  }
};
