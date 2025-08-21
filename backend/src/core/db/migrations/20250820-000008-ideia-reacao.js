module.exports = {
  async up(queryInterface, Sequelize) {
    // tabela
    await queryInterface.sequelize.query(`
      CREATE TABLE IF NOT EXISTS ideia_reacao (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        ideia_id UUID NOT NULL REFERENCES ideia(id) ON DELETE CASCADE,
        autor_usuario_id UUID NOT NULL REFERENCES usuario(id) ON DELETE CASCADE,
        -- alvo da reação no Misskey (pode ser a nota raiz da ideia ou a nota do comentário)
        misskey_nota_id TEXT NOT NULL,
        reaction TEXT NOT NULL,
        criado_em TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    // evita duplicar log da mesma pessoa no mesmo alvo
    await queryInterface.sequelize.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS ux_ideia_reacao_unique
      ON ideia_reacao (autor_usuario_id, misskey_nota_id);
    `);

    // index para consultas por ideia
    await queryInterface.sequelize.query(`
      CREATE INDEX IF NOT EXISTS ix_ideia_reacao_ideia
      ON ideia_reacao (ideia_id);
    `);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS ideia_reacao;`);
  },
};
