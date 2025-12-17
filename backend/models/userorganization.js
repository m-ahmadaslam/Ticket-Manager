'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class UserOrganization extends Model {
    static associate(models) {
      // No additional associations needed for junction table
    }
  }

  UserOrganization.init({
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    organizationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'organizations',
        key: 'id'
      }
    }
  }, {
    sequelize,
    modelName: 'UserOrganization',
    tableName: 'UserOrganizations',
    timestamps: true
  });

  return UserOrganization;
};