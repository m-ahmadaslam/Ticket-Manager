const ticketRepository = require('../repositories/ticketRepository');
const notificationService = require('./notificationService');
const { User, Organization } = require('../models');
const { Op } = require('sequelize');

class TicketService {
    async createTicket(ticketData, assignedTo) {
        
        if (ticketData.deadline) {
            const deadlineDate = new Date(ticketData.deadline);
            const now = new Date();

            if (deadlineDate < now) {
                const startOfToday = new Date();
                startOfToday.setHours(0, 0, 0, 0);

                if (deadlineDate < startOfToday) {
                    throw new Error('Deadline cannot be in the past');
                }
            }
        }

        
        const ticket = await ticketRepository.create(ticketData);

        
        if (assignedTo && Array.isArray(assignedTo)) {
            await ticketRepository.setAssignedUsers(ticket, assignedTo);

            
            const notifications = assignedTo.map(assignedUserId => ({
                userId: assignedUserId,
                ticketId: ticket.id,
                message: `You have been assigned to a new ticket: ${ticketData.title}`,
                type: 'ticket_assigned',
                isRead: false
            }));

            await notificationService.bulkCreateNotifications(notifications);
        }

        
        return await ticketRepository.findById(ticket.id);
    }

    async getAllTickets(userId, userRole, organizationId) {
        
        let orgIds = [];
        if (organizationId) {
            orgIds = [organizationId];
        } else {
            
            const user = await User.findByPk(userId, {
                include: [{ model: Organization, as: 'organizations' }]
            });
            if (!user) throw new Error('User not found');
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
            includeOptions.push({
                model: User,
                as: 'assignedUsers',
                attributes: ['id', 'name'],
                where: { id: userId },
                required: true
            });
        } else {
            includeOptions.push({
                model: User,
                as: 'assignedUsers',
                attributes: ['id', 'name'],
                required: false
            });
        }

        return await ticketRepository.findAll(whereCondition, includeOptions);
    }

    async getTicketById(id) {
        return await ticketRepository.findById(id);
    }

    async updateTicket(id, updateData, assignedTo, actingUserId) {
        
        const ticket = await ticketRepository.findById(id);
        if (!ticket) throw new Error('Ticket not found');

        const currentAssignedIds = ticket.assignedUsers ? ticket.assignedUsers.map(u => u.id) : [];

        await ticketRepository.update(ticket, updateData);

        
        if (assignedTo && Array.isArray(assignedTo)) {
            await ticketRepository.setAssignedUsers(ticket, assignedTo);


            const newAssignments = assignedTo.filter(uid => !currentAssignedIds.includes(uid));

            const notifications = newAssignments.map(assignedUserId => ({
                userId: assignedUserId,
                ticketId: ticket.id,
                message: `You have been assigned to ticket: ${ticket.title}`,
                type: 'ticket_assigned',
                isRead: false
            }));

            await notificationService.bulkCreateNotifications(notifications);
        }

        const usersToNotify = assignedTo && Array.isArray(assignedTo) ? assignedTo : currentAssignedIds;

        const distinctUsersToNotify = [...new Set(usersToNotify)].filter(uid => uid !== actingUserId);

        const updateNotifications = distinctUsersToNotify.map(uid => ({
            userId: uid,
            ticketId: ticket.id,
            message: `Ticket "${ticket.title}" has been updated`,
            type: 'ticket_updated',
            isRead: false
        }));

        await notificationService.bulkCreateNotifications(updateNotifications);

        return ticket;
    }

    async deleteTicket(id) {
        return await ticketRepository.delete(id);
    }
}

module.exports = new TicketService();
