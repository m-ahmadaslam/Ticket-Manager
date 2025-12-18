const commentRepository = require('../repositories/commentRepository');
const ticketRepository = require('../repositories/ticketRepository');
const notificationService = require('./notificationService');

class CommentService {
    async getCommentsByTicket(ticketId) {
        const comments = await commentRepository.findByTicketId(ticketId);

        
        return comments.map(comment => ({
            id: comment.id,
            content: comment.content,
            userId: comment.userId,
            user: {
                id: comment.author.id,
                name: comment.author.name
            },
            createdAt: comment.createdAt,
            likes: comment.likes || 0
        }));
    }

    async createComment(ticketId, userId, content) {
        const comment = await commentRepository.create({
            content,
            ticketId,
            userId
        });

        
        const ticket = await ticketRepository.findById(ticketId);

        if (ticket) {
            const assignedIds = ticket.assignedUsers ? ticket.assignedUsers.map(u => u.id) : [];
            const recipientIds = new Set([...assignedIds, ticket.createdBy]);
            
            recipientIds.delete(userId);

            const notifications = Array.from(recipientIds).map(recipientId => ({
                userId: recipientId,
                ticketId: ticket.id,
                message: `New comment on ticket "${ticket.title}"`,
                type: 'comented',
                isRead: false
            }));

            await notificationService.bulkCreateNotifications(notifications);
        }

        return comment;
    }

    async updateComment(id, userId, content) {
        const comment = await commentRepository.findById(id);
        if (!comment) {
            throw new Error('Comment not found');
        }

        if (comment.userId !== userId) {
            throw new Error('Not authorized');
        }

        return await commentRepository.update(comment, { content });
    }

    async deleteComment(id, userId) {
        const comment = await commentRepository.findById(id);
        if (!comment) {
            throw new Error('Comment not found');
        }

        if (comment.userId !== userId) {
            throw new Error('Not authorized');
        }

        return await commentRepository.delete(comment);
    }

    async likeComment(id) {
        const comment = await commentRepository.findById(id);
        if (!comment) {
            throw new Error('Comment not found');
        }

        await commentRepository.incrementLike(comment);
        return comment;
    }
}

module.exports = new CommentService();
