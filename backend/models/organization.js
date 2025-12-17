'use strict'


const { Model } = require('sequelize')



module.exports = (sequelize, DataTypes) => {

  class Organization extends Model {

    static associate(models) {

      Organization.belongsTo(models.User, {
        foreignKey: 'ownerId',
        as: 'owner'

      });

      Organization.belongsToMany(models.User, {
        through: models.UserOrganization,
        foreignKey: 'organizationId',
        as: 'users'

      });

      Organization.hasMany(models.Ticket, {

        foreignKey: 'organizationId',
        as: 'tickets'

      });

    }


  }

  Organization.init({
    name: {
      type: DataTypes.STRING,
      allowNull: false,

      validate: {
        notEmpty: true,
        len: [2, 100]
      }
    },

    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {

        model: 'Users',
        key: 'id'


      }
    }


  }, {
    sequelize,
    modelName: 'Organization',
    tableName: 'Organizations',
    timestamps: true

  })

  return Organization;



}