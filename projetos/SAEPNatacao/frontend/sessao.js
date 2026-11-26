// SAEPNATACAO — FRONTEND / CONTROLE DE SESSÃO LOCAL
// Este arquivo é incluído nas páginas internas para bloquear acesso sem login.
// Observação: a sessão é controlada no navegador; esta versão não usa token JWT.

// Recupera do localStorage os dados do usuário e o horário de expiração gravados no login.
const usuario = JSON.parse(localStorage.getItem('usuario'));
const expira = localStorage.getItem('expira');

// Se não há usuário salvo, retorna para o formulário de login.
if (!usuario) {
    window.location.href = 'login.html'; // Ninguém está logado.
} else if (!expira || Date.now() > Number(expira)) {
    // Se o prazo não existe ou já passou, informa e encerra a sessão local.
    alert('Sua sessao expirou, faça login novamente');
    logout();
}

// Reconfere a validade a cada 30 segundos enquanto a página estiver aberta.
setInterval(() => {
    if (Date.now() > Number(expira)) {
        alert('Sua sessao expirou, faça login novamente');
        logout();
    }
}, 30000);

// Remove os dados locais da sessão e redireciona ao login.
function logout() {
    localStorage.removeItem('usuario');
    localStorage.removeItem('expira');
    window.location.href = 'login.html';
}

// Volta para o menu principal sem encerrar a sessão.
function voltar() {
    window.location.href = 'principal.html';
}
