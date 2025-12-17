'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Ticket extends Model {
    static associate(models) {
      // Ticket belongs to Organization
      Ticket.belongsTo(models.Organization, {
        foreignKey: 'organizationId',
        as: 'organization'
      });

      // Ticket belongs to User (creator) - ONLY ADMIN
      Ticket.belongsTo(models.User, {
        foreignKey: 'createdBy',
        as: 'creator'
      });

      // Ticket belongs to many Users (assigned users who can view/edit)
      Ticket.belongsToMany(models.User, {
        through: models.TicketAssignment,
        foreignKey: 'ticketId',
        as: 'assignedUsers'
      });

      // Ticket has many Notifications
      Ticket.hasMany(models.Notification, {
        foreignKey: 'ticketId',
        as: 'notifications'
      });

      // Ticket has many Comments
      Ticket.hasMany(models.Comment, {
        foreignKey: 'ticketId',
        as: 'comments',
        onDelete: 'CASCADE' // Delete comments when ticket is deleted
      });
    }
  }

  Ticket.init({
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [3, 200]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM,
      values: ['open', 'in-progress', 'closed'],
      defaultValue: 'open',
      allowNull: false
    },
    priority: {
      type: DataTypes.ENUM,
      values: ['low', 'medium', 'high'],
      defaultValue: 'medium',
      allowNull: false
    },
    deadline: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isDate: true,
        isAfter: new Date().toISOString() // Deadline must be in future
      }
    },
    organizationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Organizations',
        key: 'id'
      },
      onDelete: 'CASCADE' // Delete ticket if organization is deleted
    },
    createdBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      },
      onDelete: 'SET NULL' // Keep ticket but set createdBy to NULL if user deleted
    }
  }, {
    sequelize,
    modelName: 'Ticket',
    tableName: 'Tickets',
    timestamps: true
  });

  return Ticket;
};