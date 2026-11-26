// SAEPNATACAO — FRONTEND / CADASTRO E CRUD DE RESPONSÁVEIS
// Usa as funções de api.js para listar, cadastrar, pesquisar, editar e excluir responsáveis.

// Carrega a listagem assim que o arquivo JS é executado pela página Responsavel.html.
listar();

// Solicita ao backend a lista completa e encaminha os dados para montarTabela().
async function listar(){
    montarTabela(await buscarJson('/responsavel'));
}

// Gera as linhas HTML da tabela a partir do array retornado pelo endpoint GET /responsavel.
function montarTabela(lista){
    document.getElementById('tabela').innerHTML = lista.map(item => `
        <tr>
            <td>${item.id_responsavel}</td>
            <td>${item.Responsavel}</td>
            <td>${item.email}</td>
            <td>
                <button onclick="editar(${item.id_responsavel})">Editar</button>
                <button onclick="excluir(${item.id_responsavel})">Excluir</button>
            </td>
        </tr>
    `).join(''); // Junta todas as linhas em uma única string.
}

// Lê os inputs do formulário e cria um objeto com os mesmos nomes esperados em req.body.
function lerCampos(){
    return {
        Responsavel: document.getElementById('nome').value,
        CPF: document.getElementById('cpf').value,
        email: document.getElementById('email').value,
        telefone: document.getElementById('telefone').value
    };
}

// Textos de validação: as chaves devem ser iguais às propriedades de lerCampos().
const MENSAGENS = {
    Responsavel: 'Informe o nome.',
    CPF: 'Informe o CPF.',
    email: 'Informe o e-mail.',
    telefone: 'Informe o telefone.'
};

// Confere os campos obrigatórios e mostra a primeira mensagem que estiver faltando.
function camposValidos(dados){
    for(const campo in MENSAGENS){
        if(dados[campo] == ''){
            alert(MENSAGENS[campo]);
            return false;
        }
    }
    return true;
}

// Cadastra o responsável e, quando a API confirma sucesso, limpa e recarrega a tabela.
async function cadastrar(){
    const dados = lerCampos();
    if(!camposValidos(dados)) return;

    if(await enviar('/responsavel', 'POST', dados)){
        limparCampos();
        listar();
    }
}

// Esvazia os quatro campos do formulário pelos seus IDs HTML.
function limparCampos(){
    ['nome', 'cpf', 'email', 'telefone'].forEach(id => document.getElementById(id).value = '');
}

// Pesquisa por termo; sem texto, volta a mostrar a lista completa.
async function pesquisar(){
    const termo = document.getElementById('busca').value;

    if(termo == ''){
        listar();
        return;
    }

    const lista = await buscarJson(`/responsavel/busca/${termo}`);
    if(lista.length == 0) alert('Nenhum registro encontrado.');
    montarTabela(lista);
}

// Busca o registro pelo ID e solicita novos valores com prompt().
async function editar(id){
    const atual = await buscarJson(`/responsavel/${id}`); // Dados atuais preenchidos no banco.

    const nome = prompt('Nome', atual.Responsavel);
    if(nome == null) return; // Cancelar interrompe o fluxo sem enviar alterações.

    const cpf = prompt('CPF', atual.cpf);
    if(cpf == null) return;

    const email = prompt('E-mail', atual.email);
    if(email == null) return;

    const telefone = prompt('Telefone', atual.telefone);
    if(telefone == null) return;

    // Envia os quatro novos valores para PUT /responsavel/:id.
    await enviar(`/responsavel/${id}`, 'PUT', { Responsavel: nome, CPF: cpf, email, telefone });
    listar();
}

// Pede confirmação antes de enviar DELETE para o backend.
async function excluir(id){
    if(!confirm('Deseja excluir este registro?')) return;

    await enviar(`/responsavel/${id}`, 'DELETE');
    listar();
}
