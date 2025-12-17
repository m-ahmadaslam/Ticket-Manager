const cron = require('node-cron')
const { Ticket, User } = require('../models')
const notificationService = require('../services/notificationService')
const { Op } = require('sequelize')


const startDeadlineJob = () => {

    cron.schedule('0 9 * * *', async () => {
        console.log(' Running Deadline Reminder Job...')


        const tomorrow = new Date()
        tomorrow.setDate(tomorrow.getDate() + 1);

        try {
            const tickets = await Ticket.findAll({
                where: {
                    deadline: {
                        [Op.lte]: tomorrow,
                        [Op.gte]: new Date()
                    },
                    status: { [Op.ne]: 'closed' }
                },
                include: [{
                    model: User,
                    as: 'assignedUsers'
                }]
            });

            tickets.forEach(ticket => {
                if (ticket.assignedUsers) {
                    ticket.assignedUsers.forEach(user => {
                        notificationService.createNotification(
                            user.id,
                            `Reminder :Ticket ${ticket.title} is due today`,
                            'deadline_reminder',
                            ticket.id);
                    });

                }

            });

        } catch (error) {
            console.error('Error in deadline job:', error)
        }
    })

}

module.exports = startDeadlineJob