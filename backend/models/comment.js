'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Comment extends Model {
    static associate(models) {
      
      Comment.belongsTo(models.Ticket, {
        foreignKey: 'ticketId',
        as: 'ticket'
      });

      Comment.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'author'
      });

      Comment.belongsTo(models.Comment, {
        foreignKey: 'parentCommentId',
        as: 'parentComment'
      });

      Comment.hasMany(models.Comment, {
        foreignKey: 'parentCommentId',
        as: 'replies'
      });
    }
  }

  Comment.init({
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 5000] 
      }
    },
    likes: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    ticketId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Tickets',
        key: 'id'
      },
      onDelete: 'CASCADE' 
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    parentCommentId: {
      type: DataTypes.INTEGER,
      allowNull: true, 
      references: {
        model: 'Comments',
        key: 'id'
      },
      onDelete: 'CASCADE' 
    },
    isEdited: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    editedAt: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Comment',
    tableName: 'Comments',
    timestamps: true
  });

  return Comment;
};