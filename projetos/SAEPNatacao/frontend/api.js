// SAEPNATACAO — FRONTEND / COMUNICAÇÃO COM A API
// Todos os arquivos JS do frontend usam estas funções para conversar com o backend.
// AJUSTE API se o backend estiver em outro computador, domínio ou porta.

// Endereço base da API Express iniciada por backend/app.js (PORT = 3025).
const API = 'http://localhost:3025';

// GET: busca um caminho da API e transforma a resposta recebida em JSON.
async function buscarJson(caminho) {
    const resposta = await fetch(API + caminho); // Monta a URL e aguarda a resposta HTTP.
    return resposta.json();                     // Converte o corpo JSON em objeto/array JS.
}

// POST/PUT/DELETE: envia dados opcionais e devolve o status HTTP junto do JSON.
async function enviarJson(caminho, metodo, dados) {
    const opcoes = { method: metodo }; // Define o método HTTP da operação.

    if (dados) { // Só adiciona cabeçalho e corpo quando há dados para enviar.
        opcoes.headers = { 'Content-Type': 'application/json' };
        opcoes.body = JSON.stringify(dados); // Converte objeto JS para texto JSON.
    }

    const resposta = await fetch(API + caminho, opcoes);
    return { ok: resposta.ok, dados: await resposta.json() }; // ok indica sucesso HTTP.
}

// Atalho usado pelos formulários: exibe a mensagem que a API devolveu.
async function enviar(caminho, metodo, dados) {
    const { ok, dados: json } = await enviarJson(caminho, metodo, dados);
    alert(json.mensagem); // Mostra feedback de cadastro, edição ou exclusão.
    return ok;             // Permite ao chamador decidir se limpa ou recarrega a tela.
}
