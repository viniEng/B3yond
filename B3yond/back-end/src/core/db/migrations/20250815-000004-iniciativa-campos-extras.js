'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const add = async (col, type) =>
      queryInterface.addColumn('iniciativa', col, { type, allowNull: true });

    await add('objetivo', Sequelize.TEXT);
    await add('justificativa', Sequelize.TEXT);
    await add('stakeholders', Sequelize.TEXT);
    await add('prazo', Sequelize.TEXT);
    await add('orcamento', Sequelize.TEXT);
    await add('kpis', Sequelize.TEXT);
    await add('inspiracoes', Sequelize.TEXT);
    await add('categoria', Sequelize.TEXT);
  },

  async down(queryInterface) {
    const cols = ['objetivo','justificativa','stakeholders','prazo','orcamento','kpis','inspiracoes','categoria'];
    for (const c of cols) {
      // remove se existir (idempotente)
      try { await queryInterface.removeColumn('iniciativa', c); } catch {}
    }
  },
};
