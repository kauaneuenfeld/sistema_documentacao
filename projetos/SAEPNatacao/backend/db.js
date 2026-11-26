// SAEPNATACAO — BACKEND / CONEXÃO COM O MYSQL
// Este arquivo cria e exporta a conexão que o app.js usa para executar SQL.
// AJUSTE AQUI os dados do seu MySQL: host, user, password e database.

// Importa o driver mysql2 instalado pelo npm install do backend.
const mysql = require('mysql2');

// Configura uma conexão direta com o banco de dados do projeto.
const connection = mysql.createConnection({
  host: "localhost",       // Endereço do servidor MySQL; localhost = este computador.
  user: "root",            // USUÁRIO DO MYSQL: substitua pelo usuário da sua instalação.
  password: "root",        // SENHA DO MYSQL: substitua pela senha real desse usuário.
  database: "SaepNatacao", // BANCO utilizado; deve existir antes de iniciar a API.
  dateStrings: true,        // Retorna datas como texto, evitando conversões automáticas de fuso.
});

// Abre a conexão e informa no terminal se o banco está acessível.
connection.connect((erro) => {
  if (erro) {
    console.log('Erro ao conectar:', erro); // Mostra o erro para facilitar o diagnóstico.
    return;                                 // Interrompe o callback quando a conexão falha.
  }

  console.log('Banco conectado com sucesso!'); // Confirma que o MySQL respondeu.
});

// Permite que app.js importe esta mesma conexão com require('./db').
module.exports = connection;
