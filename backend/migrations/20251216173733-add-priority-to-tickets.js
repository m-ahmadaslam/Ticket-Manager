'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('Tickets', 'priority', {
      type: Sequelize.ENUM('low', 'medium', 'high'),
      defaultValue: 'medium',
      allowNull: false
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Tickets', 'priority');
  }
};
