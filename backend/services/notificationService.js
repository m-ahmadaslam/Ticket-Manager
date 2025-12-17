const { Notification } = require('../models');

exports.createNotification = async (userId, message, type, ticketId = null) => {
    try {
        await Notification.create({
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
