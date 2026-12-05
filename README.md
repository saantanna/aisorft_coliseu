# Coliseu Airsoft

Plataforma integrada: site institucional, e-commerce, área do cliente e painel administrativo.

## Stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Banco: PostgreSQL + Prisma
- Organização: monorepo npm workspaces

## Requisitos
- Node.js 20+
- npm 10+
- PostgreSQL 15+

## Instalação
1. `npm install`
2. Copie `apps/api/.env.example` para `apps/api/.env`.
3. Copie `apps/web/.env.example` para `apps/web/.env` e ajuste `VITE_API_URL` se a API não estiver em `http://localhost:3333/api`.
4. Configure `DATABASE_URL` com as credenciais do PostgreSQL e SMTP para envio de verificação e recuperação de senha.
5. `npm run prisma:generate -w apps/api`
6. `npm run db:push -w apps/api`
7. `npm run dev`

- Frontend: http://localhost:5173
- API: http://localhost:3333/api/health

Cadastro e login de clientes, confirmação de e-mail, recuperação de senha e sessões seguras estão disponíveis pela área de conta do site. As senhas são armazenadas com scrypt; sessões e tokens de uso único são armazenados apenas como hashes.

Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` e `MAIL_FROM` no ambiente da API para habilitar o envio de mensagens. Em produção, use HTTPS e configure `WEB_ORIGIN` para a origem real do frontend. Sem SMTP configurado, operações que dependem de e-mail retornam erro explícito e não criam cadastros incompletos.

Validação rápida da API: `npm test -w apps/api`. Pagamentos e compras permanecem desabilitados até a implementação dos módulos correspondentes.
