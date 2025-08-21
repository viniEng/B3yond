'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');

    await queryInterface.createTable('ideia', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },

      titulo:        { type: Sequelize.TEXT, allowNull: false },
      descricao:     { type: Sequelize.TEXT, allowNull: true },
      categoria:     { type: Sequelize.TEXT, allowNull: true },

      autor_usuario_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'usuario', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },

      // espelho no Misskey (nota raiz)
      misskey_nota_raiz_id: { type: Sequelize.TEXT, allowNull: true, unique: true },
      misskey_url:          { type: Sequelize.TEXT, allowNull: true },

      criado_em:     { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
      atualizado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
    });

    await queryInterface.addIndex('ideia', ['autor_usuario_id'], { name: 'idx_ideia_autor' });
    await queryInterface.addIndex('ideia', ['criado_em'], { name: 'idx_ideia_criado_em' });
    await queryInterface.addIndex('ideia', ['categoria'], { name: 'idx_ideia_categoria' });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex('ideia', 'idx_ideia_categoria');
    await queryInterface.removeIndex('ideia', 'idx_ideia_criado_em');
    await queryInterface.removeIndex('ideia', 'idx_ideia_autor');
    await queryInterface.dropTable('ideia');
  },
};
