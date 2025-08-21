'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto;`);

    await queryInterface.createTable('iniciativa', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal('gen_random_uuid()') },
      titulo: { type: Sequelize.TEXT, allowNull: false },
      descricao: { type: Sequelize.TEXT, allowNull: true },

      autor_usuario_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'usuario', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      status: { type: Sequelize.TEXT, allowNull: false, defaultValue: 'rascunho' },
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
      atualizado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
    });

    await queryInterface.addIndex('iniciativa', ['autor_usuario_id'], { name: 'idx_iniciativa_autor' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('iniciativa', 'idx_iniciativa_autor');
    await queryInterface.dropTable('iniciativa');
  },
};
