# SAEPNatacao — projeto integrado e comentado

Este diretório preserva o código do SAEPNatacao que foi incorporado ao Sistema de Documentação Offline. Os arquivos `frontend/`, `backend/` e `entregas/` estão mantidos juntos para que o projeto também possa ser executado separadamente.

## Estrutura

- `frontend/`: páginas HTML e JavaScript executados no navegador.
- `backend/`: API Express e conexão mysql2 com o banco.
- `entregas/DB.sql`: criação das tabelas e dados de demonstração.
- `entregas/ModeloDER.png`: diagrama entidade-relacionamento original.
- `entregas/documentacao.docx`: documento original entregue junto do projeto.

## O que editar para configurar

| Arquivo | Variável / item | Para que serve |
|---|---|---|
| `backend/db.js` | `host` | Endereço do servidor MySQL (`localhost` na máquina local). |
| `backend/db.js` | `user` | Usuário do MySQL, por exemplo `root`. |
| `backend/db.js` | `password` | Senha desse usuário MySQL. |
| `backend/db.js` | `database` | Nome do banco, por padrão `SaepNatacao`. |
| `backend/app.js` | `CHAVE` | Chave usada para cifrar/decifrar CPF; deve combinar com o SQL. |
| `backend/app.js` | `PORT` | Porta do backend, padrão `3025`. |
| `frontend/api.js` | `API` | URL base do backend; ajuste também se mudar a porta. |
| `frontend/login.js` | `TEMPO_SESSAO` | Duração da sessão local no navegador. |
| `backend/app.js` + `DB.sql` | rotas, nomes e SQL | Se renomear tabela/campo, atualize os dois lados. |

## Instalação e execução

1. Instale Node.js e MySQL Server. Abra o MySQL Workbench e execute `entregas/DB.sql`.
2. No terminal, entre em `backend/` e rode `npm install`.
3. Ajuste `backend/db.js` para as credenciais do seu MySQL.
4. Rode `node app.js` dentro de `backend/`.
5. Abra `frontend/` com uma extensão de servidor local, como Live Server, e acesse `principal.html` via `login.html`.

Contas criadas pelo SQL de demonstração: `admin`, `bruna` ou `Diego`; a senha das três é `123`.

## Observações importantes do código original

- O login consulta a tabela `usuarios` usando `SHA2(?, 256)`. Esta versão **não implementa JWT**.
- A sessão é armazenada no `localStorage` do navegador com validade local. Isso não substitui autenticação/sessão validada no servidor.
- A chave AES (`chave123`) e a senha `root` do MySQL são valores demonstrativos. Não use esses valores em produção.
- O CORS está liberado com `cors()` sem restrição de origem, adequado apenas ao ambiente simples de demonstração.
- O código foi comentado para estudo e manutenção; a lógica funcional foi mantida, sem reformular o sistema.


## Localização dentro do sistema de documentação

O conteúdo completo do projeto, organizado arquivo por arquivo, também está na página **JavaScript → Guide → Project**. A pasta física `projetos/SAEPNatacao/` mantém os arquivos originais comentados para edição e execução.
