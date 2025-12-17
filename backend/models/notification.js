'use strict'


const { Model } = require('sequelize');


module.exports = (sequelize, DataTypes) => {

  class Notification extends Model {

    static associate(models) {

      Notification.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });

      Notification.belongsTo(models.Ticket, {
        foreignKey: 'ticketId',
        as: 'ticket'
      });

    }

  }

  Notification.init({

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,

    },
    type: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [['ticket_created', 'ticket_updated', 'ticket_deleted', 'ticket_assigned', 'invitation', 'comented']]
      }
    },
    isRead: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    ticketId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Tickets',
        key: 'id'
      }


    }

  }, {
    sequelize,
    modelName: 'Notification',
    tableName: 'Notifications',
    timestamps: true

  })
  return Notification;

}
