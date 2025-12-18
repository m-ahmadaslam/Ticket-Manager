const { Comment, User } = require('../models');

class CommentRepository {
    async create(data, transaction = null) {
        return await Comment.create(data, { transaction });
    }

    async findByTicketId(ticketId) {
        return await Comment.findAll({
            where: { ticketId },
            include: [
                { model: User, as: 'author', attributes: ['id', 'name'] }
            ],
            order: [['createdAt', 'DESC']]
        });
    }

    async findById(id) {
        return await Comment.findByPk(id);
    }

    async update(comment, data, transaction = null) {
        return await comment.update(data, { transaction });
    }

    async delete(comment, transaction = null) {
        return await comment.destroy({ transaction });
    }

    async incrementLike(comment, transaction = null) {
        return await comment.increment('likes', { transaction });
    }
}

module.exports = new CommentRepository();
