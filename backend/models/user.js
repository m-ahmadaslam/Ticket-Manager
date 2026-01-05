'use strict';

const { Model } = require('sequelize');


module.exports = (sequelize, DataTypes) => {

  class User extends Model {

    static associate(models) {

      User.belongsToMany(models.Organization, {
        
        through: models.UserOrganization,
        foreignKey: 'userId', 
        as: 'organizations'   

      });

      User.hasMany(models.Ticket, {
        foreignKey: 'createdBy',
        as: 'createdTickets'
      });

      User.belongsToMany(models.Ticket, {
        through: models.TicketAssignment,
        foreignKey: 'userId',
        as: 'assignedTickets'
      });


      User.hasMany(models.Notification, {
        foreignKey: 'userId',
        as: 'notifications'
      });

      User.hasMany(models.Organization, {
        foreignKey: 'ownerId',
        as: 'ownedOrganization'
      });


      User.hasMany(models.Comment, {
        foreignKey: 'userId',
        as: 'comments'
      });

    }
  }

  User.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [2, 100]
      }

    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true, 
      validate: {
        isEmail: true

      }
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validator: {
        notEmpty: true,
        len: [6, 255]
      }
    },

    role: {
      type: DataTypes.ENUM,
      values: ['admin', 'coworker'],  
      defaultValue: 'coworker',
      allowNull: false
    }

  }, {
    sequelize,
    modelName: 'User',
    tableName: 'Users',
    timestamps: true 
  })

  return User;

};