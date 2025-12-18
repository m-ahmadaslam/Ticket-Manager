const commentService = require('../services/commentService');

exports.getCommentsByTicket = async (req, res) => {
    try {
        const { ticketId } = req.params;
        const formattedComments = await commentService.getCommentsByTicket(ticketId);
        res.json(formattedComments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.createComment = async (req, res) => {
    try {
        const { ticketId } = req.params;
        const { content } = req.body;
        const userId = req.user.id;

        if (!content) {
            return res.status(400).json({ message: 'Content is required' });
        }

        const comment = await commentService.createComment(ticketId, userId, content);
        res.status(201).json({ message: 'Comment created', comment });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.updateComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const userId = req.user.id;

        const comment = await commentService.updateComment(id, userId, content);
        res.json({ message: 'Comment updated', comment });

    } catch (error) {
        console.error(error);
        if (error.message === 'Comment not found') {
            return res.status(404).json({ message: error.message });
        }
        if (error.message === 'Not authorized') {
            return res.status(403).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.deleteComment = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        await commentService.deleteComment(id, userId);
        res.json({ message: 'Comment deleted' });

    } catch (error) {
        console.error(error);
        if (error.message === 'Comment not found') {
            return res.status(404).json({ message: error.message });
        }
        if (error.message === 'Not authorized') {
            return res.status(403).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.likeComment = async (req, res) => {
    try {
        const { id } = req.params;
        await commentService.likeComment(id);
        res.json({ message: 'Comment liked' });
    } catch (error) {
        console.error(error);
        if (error.message === 'Comment not found') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

