const ticketService = require('../services/ticketService');

exports.createTicket = async (req, res) => {
    try {
        const { title, description, status, priority, deadline, organizationId, assignedTo } = req.body;
        const userId = req.user.id;

        const ticketData = {
            title,
            description,
            status: status || 'Backlog',
            priority: priority || 'Medium',
            deadline: deadline && deadline !== '' ? deadline : null,
            organizationId,
            createdBy: userId
        };

        const newTicket = await ticketService.createTicket(ticketData, assignedTo);
        res.status(201).json({ message: 'Ticket created successfully', ticket: newTicket });

    } catch (error) {
        console.error(error);
        if (error.message === 'Deadline cannot be in the past') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.getAllTickets = async (req, res) => {
    try {
        const { organizationId } = req.query;
        const userId = req.user.id;
        const userRole = req.user.role;

        const tickets = await ticketService.getAllTickets(userId, userRole, organizationId);
        res.json(tickets);
    } catch (error) {
        console.error(error);
        if (error.message === 'User not found') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.getTicketById = async (req, res) => {
    try {
        const { id } = req.params;
        const ticket = await ticketService.getTicketById(id);

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }
        res.json(ticket);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.updateTicket = async (req, res) => {
    try {
        const { title, description, status, priority, assignedTo, deadline } = req.body;
        const { id } = req.params;
        const actingUserId = req.user.id;

        const updateData = {
            title,
            description,
            status,
            priority,
            deadline: deadline && deadline !== '' ? deadline : null
        };

        await ticketService.updateTicket(id, updateData, assignedTo, actingUserId);
        res.json({ message: 'Ticket updated successfully' });

    } catch (error) {
        console.error(error);
        if (error.message === 'Ticket not found') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.deleteTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await ticketService.deleteTicket(id);

        if (!deleted) {
            return res.status(404).json({ message: 'Ticket not found' });
        }
        res.json({ message: 'Ticket deleted successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
