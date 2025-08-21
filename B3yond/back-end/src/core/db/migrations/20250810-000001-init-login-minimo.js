'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // 1) extensão pgcrypto para gen_random_uuid()
    try {
      await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "pgcrypto";');
    } catch (e) {
      // se o usuário do DB não puder criar extensão, você pode:
      // - criar manualmente no banco
      // - ou trocar para defaultValue: Sequelize.literal('(uuid_generate_v4())') com a extensão uuid-ossp
      console.warn('Aviso: não foi possível criar extensão pgcrypto automaticamente:', e.message);
    }

    // 2) usuario
    await queryInterface.createTable('usuario', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      nome: { type: Sequelize.TEXT, allowNull: false },
      email: { type: Sequelize.TEXT, allowNull: true },
      ativo: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 3) conta_misskey
    await queryInterface.createTable('conta_misskey', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      usuario_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'usuario', key: 'id' },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      misskey_user_id: { type: Sequelize.TEXT, allowNull: false, unique: true },
      username: { type: Sequelize.TEXT, allowNull: false },
      host: { type: Sequelize.TEXT, allowNull: true },
      avatar_url: { type: Sequelize.TEXT, allowNull: true },
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
    });

    // 4) convite_misskey
    await queryInterface.createTable('convite_misskey', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      codigo: { type: Sequelize.TEXT, allowNull: false, unique: true },
      url: { type: Sequelize.TEXT, allowNull: false },
      criado_por_usuario_id: { type: Sequelize.UUID, allowNull: true }, // se quiser referenciar usuario, adicione FK depois
      usos_maximos: { type: Sequelize.INTEGER, allowNull: true },
      usos_atual: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      expira_em: { type: Sequelize.DATE, allowNull: true },
      vinculado_email: { type: Sequelize.TEXT, allowNull: true },
      status: { type: Sequelize.TEXT, allowNull: false, defaultValue: 'emitido' }, // emitido|utilizado|expirado|cancelado
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      utilizado_por_usuario_id: { type: Sequelize.UUID, allowNull: true },
      utilizado_em: { type: Sequelize.DATE, allowNull: true },
    });

    await queryInterface.addIndex('convite_misskey', ['status'], { name: 'convite_misskey_status_idx' });

    // 5) sessao_miauth
    await queryInterface.createTable('sessao_miauth', {
      id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      session_id: { type: Sequelize.TEXT, allowNull: false, unique: true },
      status: { type: Sequelize.TEXT, allowNull: false, defaultValue: 'pendente' }, // pendente|consumido|expirado
      criado_em: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('NOW') },
      expira_em: { type: Sequelize.DATE, allowNull: false },
      misskey_user_id: { type: Sequelize.TEXT, allowNull: true },
      usuario_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: 'usuario', key: 'id' },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('sessao_miauth');
    await queryInterface.dropTable('convite_misskey');
    await queryInterface.dropTable('conta_misskey');
    await queryInterface.dropTable('usuario');
    
  },
};
