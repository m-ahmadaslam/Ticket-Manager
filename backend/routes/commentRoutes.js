const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');

router.get('/tickets/:ticketId/comments', commentController.getCommentsByTicket);

router.post('/tickets/:ticketId/comments', commentController.createComment);

router.put('/comments/:id', commentController.updateComment);

router.delete('/comments/:id', commentController.deleteComment);

router.post('/comments/:id/like', commentController.likeComment);

module.exports = router;
