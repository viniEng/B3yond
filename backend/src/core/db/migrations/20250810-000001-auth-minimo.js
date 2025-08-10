'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`create extension if not exists "pgcrypto"`);

    await queryInterface.createTable('usuario_local', {
      id: { type: Sequelize.UUID, primaryKey: true, allowNull: false, defaultValue: Sequelize.literal('gen_random_uuid()') },
      email: { type: Sequelize.STRING, allowNull: true, unique: true },
      nome_exibicao: { type: Sequelize.STRING, allowNull: true },
      misskey_user_id: { type: Sequelize.STRING, allowNull: true, unique: true },
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
      atualizado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
    });

    await queryInterface.createTable('misskey_conta', {
      usuario_local_id: { type: Sequelize.UUID, allowNull: false, references: { model: 'usuario_local', key: 'id' }, onDelete: 'cascade' },
      misskey_user_id: { type: Sequelize.STRING, allowNull: false, unique: true },
      username: { type: Sequelize.STRING, allowNull: false },
      host: { type: Sequelize.STRING, allowNull: true },
      avatar_url: { type: Sequelize.TEXT, allowNull: true },
    });

    await queryInterface.createTable('sessao_miauth', {
      session_id: { type: Sequelize.STRING, primaryKey: true },
      status: { type: Sequelize.STRING, allowNull: false, defaultValue: 'pendente' },
      expira_em: { type: Sequelize.DATE, allowNull: false },
      misskey_user_id: { type: Sequelize.STRING, allowNull: true },
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('now()') },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('sessao_miauth');
    await queryInterface.dropTable('misskey_conta');
    await queryInterface.dropTable('usuario_local');
  },
};
