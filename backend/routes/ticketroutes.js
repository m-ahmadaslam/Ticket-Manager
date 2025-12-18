const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketcontroller');

const authMiddleware = require('../middleware/jwtmiddleware');
const roleMiddleware = require('../middleware/rolemiddleware');


router.post('/', authMiddleware, roleMiddleware('admin'), ticketController.createTicket);
router.get('/', authMiddleware, ticketController.getAllTickets);
router.get('/:id', authMiddleware, ticketController.getTicketById);
router.put('/:id', authMiddleware, ticketController.updateTicket);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), ticketController.deleteTicket);


module.exports = router;

