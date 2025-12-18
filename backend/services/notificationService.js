const notificationRepository = require('../repositories/notificationRepository');

exports.createNotification = async (userId, message, type, ticketId = null) => {
    try {
        await notificationRepository.create({
            userId,
            message,
            type,
            ticketId,
            isRead: false
        });
        console.log(`🔔 Notification sent to User ${userId}`);
    } catch (error) {
        console.error('Error creating notification:', error);
    }
};

exports.bulkCreateNotifications = async (notifications) => {
    try {
        if (!notifications || notifications.length === 0) return;
        await notificationRepository.bulkCreate(notifications);
        console.log(`🔔 Sent ${notifications.length} notifications.`);
    } catch (error) {
        console.error('Error bulk creating notifications:', error);
    }
};

exports.getNotifications = async (userId) => {
    return await notificationRepository.findByUserId(userId);
};

exports.markAsRead = async (id, userId) => {
    const result = await notificationRepository.markAsRead(id, userId);
    return result[0] > 0;
};
