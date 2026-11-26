// SAEPNATACAO — BACKEND / API REST
// Este arquivo inicia o Express e concentra as rotas usadas pelo frontend.
// Rotas principais: login, responsáveis, filhos e agendamentos.
// AJUSTE AQUI: CHAVE deve ser igual à chave usada no AES_ENCRYPT/AES_DECRYPT do DB.sql;
// PORT define a porta da API. O frontend também precisa apontar para essa porta em api.js.

// Express cria o servidor HTTP; cors libera chamadas do frontend servido em outra origem.
const express = require('express');
const cors = require('cors');
// Importa a conexão MySQL configurada em backend/db.js.
const connection = require('./db');

// Instância principal do servidor.
const server = express();
// Habilita CORS para que a página frontend possa chamar a API em localhost:3025.
server.use(cors());
// Converte corpos JSON de requisições para o objeto req.body.
server.use(express.json());

// CHAVE DE CRIPTOGRAFIA DO CPF.
// Precisa ser exatamente a mesma string usada no SQL em AES_ENCRYPT e AES_DECRYPT.
// Troque a chave nos dois lugares juntos; em um sistema real, use variável de ambiente.
const CHAVE = 'chave123';

// -----------------------------------------------------------------------------
// SAEPNATACAO — LOGIN
// Recebe login e senha e procura a combinação na tabela usuarios.
// O projeto original usa SHA2 no MySQL; ele NÃO gera nem valida JWT nesta versão.
// -----------------------------------------------------------------------------
server.post('/login', (req, res) => {
    // Extrai os campos que o frontend enviou no JSON.
    const { login, senha } = req.body;

    // O ? é um parâmetro preparado: os valores são enviados separados do SQL.
    // SHA2(?, 256) calcula o hash da senha informada para comparar com o banco.
    const sql = 'SELECT id, nome, login FROM usuarios WHERE login = ? AND senha = SHA2(?, 256)';

    // Executa a consulta com login e senha como parâmetros, evitando concatená-los no SQL.
    connection.query(sql, [login, senha], (erro, resultados) => {
        if (erro) return res.status(500).json({sucesso: false, mensagem: erro.message });

        // Nenhuma linha encontrada significa credenciais inválidas.
        if (resultados.length === 0) {
            return res.json({sucesso: false, mensagem: 'login ou senha invalidos' });
        }

        // Retorna os dados básicos do usuário que o frontend guarda na sessão local.
        res.json({sucesso: true, usuario: resultados[0] });
    });
});

// -----------------------------------------------------------------------------
// SAEPNATACAO — ETAPA 6 / RESPONSÁVEIS (CRUD)
// -----------------------------------------------------------------------------

// 6.1 — Lista os responsáveis sem expor o CPF descriptografado na listagem geral.
server.get('/Responsavel', (req, res) => {
    const sql = 'SELECT id_responsavel, Responsavel, email, telefone FROM Responsavel';

    connection.query(sql, (erro, resultados) => {
        if (erro) return res.status(500).json({ sucesso: false, mensagem: erro.message });
        res.json(resultados); // Envia a lista em JSON para a tabela do frontend.
    });
});

// 6.1b — Busca por nome, e-mail ou telefone. Esta rota deve ficar antes de /responsavel/:id.
server.get('/responsavel/busca/:termo', (req, res) => {
    const sql =
        'SELECT id_responsavel, Responsavel, email, telefone FROM Responsavel WHERE Responsavel LIKE ? OR email Like ? or telefone LIKE ? ORDER BY Responsavel';

    // Adiciona % antes/depois para localizar o termo em qualquer parte do campo.
    connection.query(sql, ['%' + req.params.termo + '%', '%' + req.params.termo + '%', '%' + req.params.termo + '%'], (erro, resultados) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json(resultados);
    });
});

// 6.1c — Busca um responsável pelo ID e descriptografa o CPF para a tela de edição.
server.get('/responsavel/:id', (req, res) => {
    const sql = `SELECT id_responsavel, Responsavel, CAST(AES_DECRYPT(cpf, ?) AS CHAR) AS cpf, email, telefone FROM Responsavel WHERE id_responsavel = ?`;

    // A chave é o primeiro parâmetro; o ID solicitado é o segundo.
    connection.query(sql, [CHAVE, req.params.id], (erro, resultados) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json(resultados[0]); // Retorna apenas o primeiro (e esperado) resultado.
    });
});

// 6.1d — Cadastra responsável e cifra o CPF antes de gravar no banco.
server.post('/responsavel', (req, res) => {
    const { Responsavel, CPF, email, telefone } = req.body;

    const sql = 'INSERT INTO Responsavel (Responsavel, CPF, email, telefone) VALUES (?, AES_ENCRYPT(?, ?), ?, ?)';

    connection.query(sql, [Responsavel, CPF, CHAVE, email, telefone], (erro, resultado) => {
        if (erro) {
            // ER_DUP_ENTRY ocorre quando o índice UNIQUE identifica um CPF já cadastrado.
            if (erro.code == 'ER_DUP_ENTRY') {
                return res.status(400).json({ mensagem: 'CPF já cadastrado.' });
            }
            return res.status(500).json({ mensagem: erro.message });
        }
        res.json({ mensagem: 'Responsavel cadastrado com sucesso!', id: resultado.insertId });
    });
});

// 6.1e — Atualiza os campos do responsável identificado pelo parâmetro :id.
server.put('/Responsavel/:id', (req, res) => {
    const { Responsavel, CPF, email, telefone } = req.body;

    const sql = `UPDATE Responsavel SET Responsavel = ?, CPF = AES_ENCRYPT(?, ?), email = ?, telefone = ? WHERE id_responsavel = ?`;

    connection.query(sql, [Responsavel, CPF, CHAVE, email, telefone, req.params.id], (erro) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json({ mensagem: 'Responsável atualizado com sucesso.' });
    });
});

// 6.1f — Exclui um responsável; o banco impede a exclusão se houver filhos relacionados.
server.delete('/Responsavel/:id', (req, res) => {
    connection.query('DELETE FROM Responsavel WHERE id_responsavel = ?', [req.params.id], (erro) => {
        if (erro) {
            // A chave estrangeira impede apagar um responsável que ainda tenha filhos.
            if (erro.code == 'ER_ROW_IS_REFERENCED_2') {
                return res.status(400).json({ mensagem: 'Responsável possui filhos e não pode ser excluído.' });
            }
            return res.status(500).json({ mensagem: erro.message });
        }
        res.json({ mensagem: 'Responsável removido com sucesso.' });
    });
});

// -----------------------------------------------------------------------------
// SAEPNATACAO — ETAPA 7 / FILHOS
// -----------------------------------------------------------------------------

// 7.1 — Cadastra um filho e vincula o registro a um responsável existente.
server.post('/filhos', (req, res) => {
    // Os nomes devem corresponder aos campos enviados por filhos.js.
    const { id_responsavel, Nome, dataNascimento, nivelNatacao } = req.body;

    // A relação é obrigatória: sem id_responsavel não é possível criar o registro.
    if (!id_responsavel) {
        return res.status(400).json({ mensagem: 'O filho deve ser associado a um responsável.' });
    }

    const sql = 'INSERT INTO Filho (id_responsavel, Nome, dataNascimento, nivelNatacao) VALUES (?, ?, ?, ?)';

    connection.query(sql, [id_responsavel, Nome, dataNascimento, nivelNatacao], (erro, resultado) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json({ mensagem: 'Filho cadastrado com sucesso!', id: resultado.insertId });
    });
});

// -----------------------------------------------------------------------------
// SAEPNATACAO — ETAPA 8 / AGENDAMENTOS
// -----------------------------------------------------------------------------

// 8.1a — Lista agendamentos com INNER JOIN entre Agendamentos, Filho e Responsavel.
server.get('/agendamentos', (req, res) => {
    const sql = `
        SELECT a.id_agendamentos, a.nomeProfessor, a.dataEhorario,
               f.Nome AS filho_nome, f.dataNascimento AS filho_nascimento, f.nivelNatacao AS filho_nivel,
               r.Responsavel AS responsavel_nome, CAST(AES_DECRYPT(r.CPF, ?) AS CHAR) AS responsavel_cpf,
               r.email AS responsavel_email, r.telefone AS responsavel_telefone
        FROM Agendamentos a
        INNER JOIN Filho f ON f.id_filho = a.id_filho
        INNER JOIN Responsavel r ON r.id_responsavel = f.id_responsavel
        ORDER BY a.dataEhorario
    `;

    // CHAVE descriptografa o CPF para a resposta; resultados vêm em ordem cronológica.
    connection.query(sql, [CHAVE], (erro, resultados) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json(resultados);
    });
});

// 8.1b — Consulta um único agendamento para preencher os valores atuais do prompt.
server.get('/agendamentos/:id', (req, res) => {
    connection.query('SELECT * FROM Agendamentos WHERE id_agendamentos = ?', [req.params.id], (erro, resultados) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json(resultados[0]);
    });
});

// 8.1c — Atualiza data e horário de um agendamento existente.
server.put('/agendamentos/:id', (req, res) => {
    const { dataEhorario } = req.body; // Valor combinado enviado pelo frontend.

    const sql = 'UPDATE Agendamentos SET dataEhorario = ? WHERE id_agendamentos = ?';

    connection.query(sql, [dataEhorario, req.params.id], (erro) => {
        if (erro) return res.status(500).json({ mensagem: erro.message });
        res.json({ mensagem: 'Data atualizada com sucesso.' });
    });
});

// Porta HTTP da API. Se mudar aqui, atualize também frontend/api.js.
const PORT = 3025;

// Inicia a API e mostra o endereço no terminal.
server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});
