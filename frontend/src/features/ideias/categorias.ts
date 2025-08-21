export const CATEGORIAS_PADRAO_GROUPED = {
    'Governança ': [
      'Melhoria de Processos Internos',
      'Indicadores e Métricas de Inovação',
      'Compliance e Conformidade Regulatória',
      'Gestão e Priorização de Iniciativas',
      'Sustentabilidade Corporativa e ESG',
    ],
    'Cultura': [
      'Programas de Engajamento Interno',
      'Capacitação e Treinamento de Colaboradores',
      'Reconhecimento e Gamificação',
      'Inclusão e Diversidade',
      'Novas Formas de Colaboração Interna',
    ],
    'Ecossistema': [
      'Parcerias com Startups',
      'Colaboração com Universidades e Centros de Pesquisa',
      'Eventos e Hackathons',
      'Co-criação com Clientes e Fornecedores',
      'Benchmarking e Melhores Práticas de Mercado',
    ],
    'Pesquisa e Desenvolvimento (P&D)': [
      'Automação de Processos',
      'Inteligência Artificial e Machine Learning',
      'Blockchain e Segurança Digital',
      'Novos Produtos e Modelos de Negócio',
      'Tecnologias Sustentáveis e Verdes',
    ],
  } as const;
  
  export const CATEGORIAS_PADRAO: string[] =
    Object.values(CATEGORIAS_PADRAO_GROUPED).flat();
  