const { Notification } = require('../models');


exports.getNotifications = async (req, res) => {
    try {
        console.log(`Fetching notifications for user ${req.user.id}`);
        const notifications = await Notification.findAll({
            where: { userId: req.user.id },
            order: [['createdAt', 'DESC']]
        });
        console.log(`Found ${notifications.length} notifications`);
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};


exports.markNotificationAsRead = async (req, res) => {
    try {

        const { id } = req.params;
        const updatedNotification = await Notification.update(
            { isRead: true },
            {
                where: { id, userId: req.user.id }
            });

        if (!updatedNotification[0]) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        res.status(200).json({ message: 'Notification marked as read' });

    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};  