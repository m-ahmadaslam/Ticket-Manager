const { Ticket, User, Organization, Sequelize } = require('../models');
const { Op } = Sequelize;

class TicketRepository {
    async create(ticketData, transaction = null) {
        return await Ticket.create(ticketData, { transaction });
    }

    async setAssignedUsers(ticket, userIds, transaction = null) {
        if (!ticket) {
            throw new Error('Ticket instance is required for assignment');
        }

        if (!Array.isArray(userIds)) {
            return;
        }

        return await ticket.setAssignedUsers(userIds, { transaction });
    }

    async findById(id) {
        return await Ticket.findByPk(id, {
            include: [
                { model: User, as: 'assignedUsers', attributes: ['id', 'name', 'email'] },
                { model: User, as: 'creator', attributes: ['id', 'name'] }
            ]
        });
    }

    async findAll(whereCondition, includeOptions) {
        return await Ticket.findAll({
            where: whereCondition,
            include: includeOptions
        });
    }

    async update(ticket, updateData, transaction = null) {
        return await ticket.update(updateData, { transaction });
    }

    async delete(id) {
        return await Ticket.destroy({ where: { id } });
    }
}

module.exports = new TicketRepository();
