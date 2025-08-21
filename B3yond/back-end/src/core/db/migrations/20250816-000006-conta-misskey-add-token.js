'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // coluna opcional, idempotente
    try {
      await queryInterface.addColumn('conta_misskey', 'access_token', {
        type: Sequelize.TEXT,
        allowNull: true,
      });
    } catch (e) {}
    try {
      await queryInterface.addIndex('conta_misskey', ['usuario_id'], 
        { name: 'idx_conta_misskey_usuario' });
    } catch (e) {}
  },

  async down(queryInterface) {
    try { await queryInterface.removeIndex('conta_misskey', 'idx_conta_misskey_usuario'); } catch {}
    try { await queryInterface.removeColumn('conta_misskey', 'access_token'); } catch {}
  },
};
