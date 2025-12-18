const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentcontroller');
const authMiddleware = require('../middleware/jwtmiddleware');


router.get('/tickets/:ticketId/comments', authMiddleware, commentController.getCommentsByTicket);


router.post('/tickets/:ticketId/comments', authMiddleware, commentController.createComment);


router.put('/comments/:id', authMiddleware, commentController.updateComment);


router.delete('/comments/:id', authMiddleware, commentController.deleteComment);

//comments like
router.post('/comments/:id/like', authMiddleware, commentController.likeComment);

module.exports = router;
