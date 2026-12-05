# Roadmap de construção

## Fase 1 — Fundação
- Monorepo e estrutura frontend/backend
- Identidade visual inicial
- API de saúde
- Modelo inicial do banco
- Papéis de usuário e entidades comerciais

## Fase 2 — Acesso e permissões
- Cadastro e login de clientes, com senhas protegidas por scrypt
- Confirmação de e-mail e recuperação de senha por links de uso único
- Sessões opacas em cookie HttpOnly, SameSite e com expiração
- Limitação de tentativas, validação de origem e middleware de autenticação
- Verificação de papel no backend (matriz de permissões e gestão de equipe ainda pendentes)
- Convites de funcionários e trilha de auditoria

Status: fluxos básicos de acesso do cliente implementados. Configuração de SMTP e atualização do banco Prisma são necessárias antes de habilitar o módulo em um ambiente.

## Fase 3 — Catálogo e estoque
- CRUD de categorias e produtos
- Upload de imagens
- Validação de preço e estoque
- Movimentações e inventário
- Revisão legal antes de publicar itens sujeitos a controle

## Fase 4 — Loja
- Busca, filtros e páginas de produto
- Carrinho persistente
- Endereços
- Frete
- Checkout

## Fase 5 — Pedidos e integrações
- Ciclo de pedidos
- Gateway de pagamento
- Webhooks idempotentes
- Notificações
- Rastreamento de entrega

## Fase 6 — Operação e lançamento
- Testes automatizados
- Segurança e LGPD
- Logs e backups
- Monitoramento
- Deploy frontend, API e banco
