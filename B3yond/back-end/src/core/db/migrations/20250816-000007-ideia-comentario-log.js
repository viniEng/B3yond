'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('ideia_comentario', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      ideia_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'ideia', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      autor_usuario_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'usuario', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      misskey_nota_id: { type: Sequelize.TEXT, allowNull: false, unique: true },
      criado_em:      { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
    });

    await queryInterface.addIndex('ideia_comentario', ['ideia_id'], { name: 'idx_ideia_comentario_ideia' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('ideia_comentario', 'idx_ideia_comentario_ideia');
    await queryInterface.dropTable('ideia_comentario');
  },
};
