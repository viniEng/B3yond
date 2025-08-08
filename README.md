# B3yond Monorepo

Repositório monorepo contendo frontend em React, backend em Node.js/Express com arquitetura Monólito Modular e serviço [Misskey](https://misskey-hub.net/) para funcionalidades sociais.

## ADRs
- **ADR-01**: Backend em arquitetura Monólito Modular, com módulos de domínio distintos e baixo acoplamento.
- **ADR-02**: Stack React no frontend e Node.js + Express no backend, comunicação via REST. Todos os serviços containerizados com Docker. Banco de dados PostgreSQL usando Sequelize. Testes unitários com Vitest.

## Pré-requisitos
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)
- [Make](https://www.gnu.org/software/make/)

## Como rodar
1. Copie os arquivos de exemplo de variáveis de ambiente:
   ```bash
   cp .env.example .env
   cp misskey/.env.example misskey/.env
   ```
2. Suba os serviços:
   ```bash
   make up
   ```
3. Execute migrações e seeders do backend:
   ```bash
   make migrate
   make seed
   ```

### Acessos
- Backend: http://localhost:3000/health
- Misskey: http://localhost:3001
- Frontend: http://localhost:5173 (porta padrão de desenvolvimento)

### Comandos úteis
- `make logs` – logs do backend
- `make migrate` – executa migrações
- `make seed` – executa seeders
- `make test` – roda testes unitários

## Padrões de módulos
O backend segue o padrão de **Monólito Modular** onde cada módulo em `src/modules/*` expõe somente sua API pública. Importações entre módulos devem passar por essas interfaces públicas garantindo contratos internos claros.

## Estrutura do Backend
```
backend/
├─ src/
│  ├─ core/               # infraestrutura transversal
│  ├─ modules/            # módulos de domínio
│  └─ routes.ts           # agrega rotas públicas
├─ tests/                 # testes unitários (Vitest)
├─ Dockerfile
├─ package.json
├─ tsconfig.json
└─ vitest.config.ts
```

### Rotas iniciais
- `GET /health` – healthcheck
- `GET /v1/users` – lista usuários (mock via Sequelize)

## Cobertura de testes
Os testes são executados com Vitest e exigem cobertura mínima de 80% (configurada em `vitest.config.ts`).
