'use strict';

const SETORES = [
  { nome: 'Inovação', slug: 'inovacao' },
  { nome: 'Tecnologia', slug: 'tecnologia' },
  { nome: 'Produtos', slug: 'produtos' },
  { nome: 'Operações', slug: 'operacoes' },
  { nome: 'Risco', slug: 'risco' },
  { nome: 'Compliance', slug: 'compliance' },
  { nome: 'Jurídico', slug: 'juridico' },
  { nome: 'Financeiro', slug: 'financeiro' },
  { nome: 'Dados & Analytics', slug: 'dados' },
  { nome: 'Segurança da Informação', slug: 'seguranca' },
  { nome: 'Comunicação', slug: 'comunicacao' },
  { nome: 'RH', slug: 'rh' },
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    for (const s of SETORES) {
      await queryInterface.sequelize.query(
        `INSERT INTO setor (id, nome, slug)
         VALUES (gen_random_uuid(), $1, $2)
         ON CONFLICT (slug) DO NOTHING`,
        { bind: [s.nome, s.slug] }
      );
    }
  },

  async down(queryInterface) {
    const slugs = SETORES.map(s => s.slug);
    const placeholders = slugs.map((_, i) => `$${i + 1}`).join(',');
    await queryInterface.sequelize.query(
      `DELETE FROM setor WHERE slug IN (${placeholders})`,
      { bind: slugs }
    );
  },
};
