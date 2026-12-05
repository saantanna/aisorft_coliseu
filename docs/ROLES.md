# Perfis administrativos planejados

- OWNER: controle total, usuários, configurações e operação.
- MANAGER: operação geral, sem poderes de proprietário.
- CATALOG: cadastro e edição de produtos e categorias.
- INVENTORY: estoque e movimentações.
- SALES: pedidos, clientes e atendimento.
- CUSTOMER: área de compras do próprio cliente.

A matriz de permissões detalhada será implementada no módulo de autenticação.
Toda autorização deve ser validada pela API; ocultar botões no frontend não é controle de acesso.
