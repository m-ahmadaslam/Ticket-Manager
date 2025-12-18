const { Notification } = require('../models');

class NotificationRepository {
    async create(data) {
        return await Notification.create(data);
    }

    async bulkCreate(data) {
        return await Notification.bulkCreate(data);
    }

    async findByUserId(userId) {
        return await Notification.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']]
        });
    }

    async markAsRead(id, userId) {
        return await Notification.update(
            { isRead: true },
            { where: { id, userId } }
        );
    }
}

module.exports = new NotificationRepository();
