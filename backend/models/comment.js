'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Comment extends Model {
    static associate(models) {
      // Comment belongs to Ticket
      Comment.belongsTo(models.Ticket, {
        foreignKey: 'ticketId',
        as: 'ticket'
      });

      // Comment belongs to User (author)
      Comment.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'author'
      });

      // Self-referential relationship for replies (nested comments)
      // A comment can have a parent comment (if it's a reply)
      Comment.belongsTo(models.Comment, {
        foreignKey: 'parentCommentId',
        as: 'parentComment'
      });

      // A comment can have many replies (child comments)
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
        len: [1, 5000] // Max 5000 characters for a comment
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
      onDelete: 'CASCADE' // Delete comment when ticket is deleted
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      },
      onDelete: 'CASCADE' // Delete comment when user is deleted
    },
    parentCommentId: {
      type: DataTypes.INTEGER,
      allowNull: true, // NULL means it's a top-level comment, not a reply
      references: {
        model: 'Comments',
        key: 'id'
      },
      onDelete: 'CASCADE' // Delete reply when parent comment is deleted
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