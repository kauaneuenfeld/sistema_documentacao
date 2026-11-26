// SAEPNATACAO — FRONTEND / CADASTRO DE FILHOS
// Carrega responsáveis no select e envia o cadastro do filho para POST /filhos.

// Preenche o select assim que a tela é aberta.
carregarResponsaveis();

// Consulta os responsáveis existentes para que o novo filho possa ser vinculado a um deles.
async function carregarResponsaveis(){
    const responsaveis = await buscarJson('/responsavel');
    const select = document.getElementById('id_responsavel');

    // Cada opção usa o ID como value e o nome como texto visível.
    responsaveis.forEach(r => {
        select.innerHTML += `<option value="${r.id_responsavel}">${r.Responsavel}</option>`;
    });
}

// Lê os campos e cria objeto com nomes que correspondem ao req.body do backend.
function lerCampos(){
    return {
        id_responsavel: document.getElementById('id_responsavel').value,
        Nome: document.getElementById('Nome').value,
        dataNascimento: document.getElementById('dataNascimento').value,
        nivelNatacao: document.getElementById('nivelNatacao').value
    };
}

// Cada chave corresponde a um campo obrigatório do objeto montado acima.
const MENSAGENS = {
    id_responsavel: 'Selecione o responsável.',
    Nome: 'Informe o nome.',
    dataNascimento: 'Informe a data de nascimento.',
    nivelNatacao: 'Selecione o nível de natação.'
};

// Retorna false no primeiro campo vazio e impede o envio do formulário.
function camposValidos(dados){
    for(const campo in MENSAGENS){
        if(dados[campo] == ''){
            alert(MENSAGENS[campo]);
            return false;
        }
    }
    return true;
}

// Envia o cadastro e limpa os campos somente depois de a API confirmar sucesso.
async function cadastrar(){
    const dados = lerCampos();
    if(!camposValidos(dados)) return;

    if(await enviar('/filhos', 'POST', dados)){
        limparCampos();
    }
}

// Restaura os campos do formulário para seus valores vazios.
function limparCampos(){
    ['id_responsavel', 'Nome', 'dataNascimento', 'nivelNatacao'].forEach(id => document.getElementById(id).value = '');
}
