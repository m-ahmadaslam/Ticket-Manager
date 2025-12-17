'use strict';


//this imports the model(db tables) base class form sequalize
const { Model } = require('sequelize');


module.exports = (sequelize, DataTypes) => {

  class User extends Model {

    //static method belongs to class itself and associated is used to define relationship between models

    static associate(models) {

      //relationship of user 

      //one user can belong to many organizations
      User.belongsToMany(models.Organization, {
        // through is used for the junction/joining point , stores rel. b/w 2 tables
        through: models.UserOrganization,
        foreignKey: 'userId', // this reference the id in the user table
        as: 'organizations'   // alia used for name in relation queries.

      });

      //user can create the ticket
      User.hasMany(models.Ticket, {
        foreignKey: 'createdBy',
        as: 'createdTickets'
      });

      //user can be assigned many tickets
      User.belongsToMany(models.Ticket, {
        through: models.TicketAssignment,
        foreignKey: 'userId',
        as: 'assignedTickets'
      });


      //user can have many notifications
      User.hasMany(models.Notification, {
        foreignKey: 'userId',
        as: 'notifications'
      });

      //user/owner has many organizations
      User.hasMany(models.Organization, {
        foreignKey: 'ownerId',
        as: 'ownedOrganization'
      });


      User.hasMany(models.Comment, {
        foreignKey: 'userId',
        as: 'comments'
      });

      // User has many Liked Comments
      // User.belongsToMany(models.Comment, {
      //   through: models.CommentLike,
      //   foreignKey: 'userId',
      //   as: 'likedComments'
      // });

    }
  }



  //Initialize the model, define the table structure and validations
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
      unique: true, //this wil create a unique constrain in db ,reject duplicates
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
      values: ['admin', 'coworker'],  // ← Add this line!
      defaultValue: 'coworker',
      allowNull: false
    }

  }, {
    sequelize,
    modelName: 'User',
    tableName: 'Users',
    timestamps: true // auto adds 2 columns createdat and updatedat 
  })

  return User;


};