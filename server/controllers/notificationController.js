import Notification from "../models/Notification.js";

export const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            user: req.user.id
        })
            .populate("relatedApplication", "status appliedAt")
            .sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            user: req.user.id,
            isRead: false
        });

        return res.status(200).json({
            success: true,
            unreadCount,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve notifications"
        });
    }
};


export const markNotificationAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user.id
            },
            {
                isRead: true
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        console.error("Mark Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notification"
        });
    }
};


export const markAllNotificationsAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            {
                user: req.user.id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read"
        });

    } catch (error) {
        console.error("Mark All Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notifications"
        });
    }
};