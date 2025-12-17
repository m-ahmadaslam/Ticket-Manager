'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class TicketAssignment extends Model {
    static associate(models) {
      // No additional associations needed for junction table
    }
  }

  TicketAssignment.init({
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    ticketId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'tickets',
        key: 'id'
      }
    }
  }, {
    sequelize,
    modelName: 'TicketAssignment',
    tableName: 'TicketAssignments',
    timestamps: true
  });

  return TicketAssignment;
};