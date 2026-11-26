// SAEPNATACAO — FRONTEND / LOGIN
// Valida os campos, solicita autenticação ao endpoint POST /login e abre o menu principal.

// Duração da sessão mantida pelo navegador: 30 minutos, em milissegundos.
// Para alterar o tempo, troque 30; 60 * 1000 representa um minuto.
const TEMPO_SESSAO = 30 * 60 * 1000;

// Executada quando a pessoa clica em Entrar na tela login.html.
async function entrar() {
  // Lê o login e a senha digitados nos campos HTML com id correspondente.
  const login = document.getElementById("login").value;
  const senha = document.getElementById("senha").value;
  const msg = document.getElementById("mensagem");
  msg.innerHTML = ""; // Apaga mensagens anteriores.

  // Impede o envio quando algum campo está vazio.
  if (login == "" || senha == "") {
    msg.innerHTML = "Preencha login e senha.";
    return;
  }

  try {
    // Envia credenciais ao servidor. A validação real ocorre no banco via SHA2(?, 256).
    const { dados } = await enviarJson("/login", "POST", { login, senha });

    if (dados.sucesso) {
      // Guarda os dados básicos do usuário e o instante de expiração no localStorage.
      localStorage.setItem("usuario", JSON.stringify(dados.usuario));
      localStorage.setItem("expira", Date.now() + TEMPO_SESSAO);
      window.location.href = "principal.html"; // Abre o menu após login bem-sucedido.
    } else {
      msg.innerHTML = dados.mensagem; // Exibe a mensagem enviada pela API.
      document.getElementById("senha").value = ""; // Limpa apenas a senha.
    }
  } catch (erro) {
    // Este bloco é usado quando a API está desligada ou a requisição falha.
    msg.innerHTML = "Não foi possível conectar ao servidor.";
  }
}
