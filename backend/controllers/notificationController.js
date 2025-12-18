const notificationService = require('../services/notificationService');

exports.getNotifications = async (req, res) => {
    try {
        console.log(`Fetching notifications for user ${req.user.id}`);
        const notifications = await notificationService.getNotifications(req.user.id);
        console.log(`Found ${notifications.length} notifications`);
        res.status(200).json(notifications);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.markNotificationAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const success = await notificationService.markAsRead(id, req.user.id);

        if (!success) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        res.status(200).json({ message: 'Notification marked as read' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};  