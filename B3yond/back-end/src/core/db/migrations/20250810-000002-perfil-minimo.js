'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS pgcrypto;');

    await queryInterface.createTable('setor', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      nome: { type: Sequelize.TEXT, allowNull: false },
      slug: { type: Sequelize.TEXT, allowNull: false, unique: true },
    });

    await queryInterface.addColumn('usuario', 'setor_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'setor', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    });

    await queryInterface.addIndex('usuario', ['setor_id'], { name: 'idx_usuario_setor' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('usuario', 'idx_usuario_setor');
    await queryInterface.removeColumn('usuario', 'setor_id');
    await queryInterface.dropTable('setor');
  },
};
