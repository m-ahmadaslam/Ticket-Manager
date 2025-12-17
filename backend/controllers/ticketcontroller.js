const { Ticket, User, Organization, Notification } = require('../models');
const { Op } = require('sequelize');

exports.createTicket = async (req, res) => {
    try {
        const { title, description, status, priority, organizationId, assignedTo, deadline } = req.body;

        // Basic validation
        if (!title || !status || !organizationId) {
            return res.status(400).json({ message: 'Title, status, and organizationId are required' })
        }

        const userId = req.user.id;

        const ticket = await Ticket.create({
            title,
            description,
            status,
            priority: priority || 'medium',
            deadline: deadline && deadline !== '' ? deadline : null,
            organizationId,
            createdBy: userId
        });

        // Handle assignments if provided
        if (assignedTo && Array.isArray(assignedTo)) {
            await ticket.setAssignedUsers(assignedTo);

            // Create notifications for assigned users
            const notifications = assignedTo.map(assignedUserId => ({
                userId: assignedUserId,
                ticketId: ticket.id,
                message: `You have been assigned to a new ticket: ${title}`,
                type: 'ticket_assigned',
                isRead: false
            }));

            if (notifications.length > 0) {
                console.log(`Creating ${notifications.length} assignments notifications`);
                await Notification.bulkCreate(notifications);
            }
        }

        // Fetch the ticket again with associations to return complete data
        const newTicket = await Ticket.findByPk(ticket.id, {
            include: [
                { model: User, as: 'assignedUsers', attributes: ['id', 'name', 'email'] }
            ]
        });

        res.status(201).json({ message: 'Ticket created successfully', ticket: newTicket });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' })
    }
}

exports.getAllTickets = async (req, res) => {
    try {
        const { organizationId } = req.query;
        const userId = req.user.id;
        const userRole = req.user.role;

        // 1. Determine Organization Scope
        let orgIds = [];
        if (organizationId) {
            orgIds = [organizationId];
        } else {
            // Fetch user's organizations
            const user = await User.findByPk(userId, {
                include: [{ model: Organization, as: 'organizations' }]
            });
            if (!user) return res.status(404).json({ message: 'User not found' });
            orgIds = user.organizations.map(org => org.id);
        }

        const whereCondition = {
            organizationId: { [Op.in]: orgIds }
        };

        // 2. Determine Role Scope
        const includeOptions = [
            { model: User, as: 'creator', attributes: ['id', 'name'] }
        ];

        if (userRole === 'coworker') {
            // Coworkers only see assigned tickets
            includeOptions.push({
                model: User,
                as: 'assignedUsers',
                attributes: ['id', 'name'],
                where: { id: userId }, // This acts as a filter (Inner Join)
                required: true
            });
        } else {
            // Admins see all, but we still want to see who is assigned
            includeOptions.push({
                model: User,
                as: 'assignedUsers',
                attributes: ['id', 'name'],
                required: false // Left Join
            });
        }

        const tickets = await Ticket.findAll({
            where: whereCondition,
            include: includeOptions
        });

        res.json(tickets);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' })
    }
}

// Get single ticket by ID
exports.getTicketById = async (req, res) => {
    try {
        const { id } = req.params;

        const ticket = await Ticket.findByPk(id, {
            include: [
                { model: User, as: 'assignedUsers', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'creator', attributes: ['id', 'name'] }
            ]
        });

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        res.json(ticket);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' })
    }
}

exports.updateTicket = async (req, res) => {
    try {
        const { title, description, status, priority, assignedTo, deadline } = req.body;
        const { id } = req.params;

        // Fetch ticket with existing assigned users to notify them about updates
        const ticket = await Ticket.findByPk(id, {
            include: [{ model: User, as: 'assignedUsers', attributes: ['id'] }]
        });

        if (!ticket) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        await ticket.update({
            title,
            description,
            status,
            priority,
            deadline: deadline && deadline !== '' ? deadline : null
        });

        const currentAssignedIds = ticket.assignedUsers ? ticket.assignedUsers.map(u => u.id) : [];

        if (assignedTo && Array.isArray(assignedTo)) {
            await ticket.setAssignedUsers(assignedTo);

            // Create notifications for NEWLY assigned users
            const notifications = assignedTo.map(assignedUserId => ({
                userId: assignedUserId,
                ticketId: ticket.id,
                message: `You have been assigned to ticket: ${title || ticket.title}`,
                type: 'ticket_assigned',
                isRead: false
            }));

            if (notifications.length > 0) {
                await Notification.bulkCreate(notifications);
            }
        }

        // Notify existing assigned users about the update (status/priority/etc)
        // We filter out users who might have just been assigned to avoid double notification if logic overlaps,
        // but for simplicity, let's just notify everyone currently assigned to the ticket about the update.
        // If assignedTo passed, we should validly use that, otherwise use currentAssignedIds
        const usersToNotify = assignedTo && Array.isArray(assignedTo) ? assignedTo : currentAssignedIds;

        // Remove the user acting (req.user.id) from notifications to avoid self-notification
        const actingUserId = req.user.id;
        const distinctUsersToNotify = [...new Set(usersToNotify)].filter(uid => uid !== actingUserId);

        const updateNotifications = distinctUsersToNotify.map(uid => ({
            userId: uid,
            ticketId: ticket.id,
            message: `Ticket "${ticket.title}" has been updated`,
            type: 'ticket_updated',
            isRead: false
        }));

        if (updateNotifications.length > 0) {
            await Notification.bulkCreate(updateNotifications);
        }

        res.json({ message: 'Ticket updated successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' })
    }
}

exports.deleteTicket = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Ticket.destroy({ where: { id } });

        if (!deleted) {
            return res.status(404).json({ message: 'Ticket not found' });
        }

        res.json({ message: 'Ticket deleted successfully' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' })
    }
}   
