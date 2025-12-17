const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentcontroller');
const authMiddleware = require('../middleware/jwtmiddleware');

// Get all comments for a ticket
router.get('/tickets/:ticketId/comments', authMiddleware, commentController.getCommentsByTicket);

// Create a comment
router.post('/tickets/:ticketId/comments', authMiddleware, commentController.createComment);

// Update a comment
router.put('/comments/:id', authMiddleware, commentController.updateComment);

// Delete a comment
router.delete('/comments/:id', authMiddleware, commentController.deleteComment);

// Like a comment
router.post('/comments/:id/like', authMiddleware, commentController.likeComment);

module.exports = router;
