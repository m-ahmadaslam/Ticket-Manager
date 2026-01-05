const express = require('express');
const router = express.Router();

const ticketController = require('../controllers/ticketController');

const roleMiddleware = require('../middleware/roleMiddleware');

const {ticketValidation} = require('../middleware/validator');

router.post('/', roleMiddleware('admin'), ticketValidation, ticketController.createTicket);
router.get('/', ticketController.getAllTickets);
router.get('/:id', ticketController.getTicketById);
router.put('/:id', ticketValidation, ticketController.updateTicket);
router.delete('/:id', roleMiddleware('admin'), ticketController.deleteTicket);

module.exports = router;


