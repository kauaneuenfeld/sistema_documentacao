// SAEPNATACAO — FRONTEND / LISTAGEM E EDIÇÃO DE AGENDAMENTOS
// O backend entrega cada agendamento com os dados relacionados de filho e responsável.

// Carrega os agendamentos assim que a página é aberta.
listar();

// Pede a lista ao endpoint GET /agendamentos e atualiza a tabela.
async function listar(){
    montarTabela(await buscarJson('/agendamentos'));
}

// Cria uma linha da tabela com os campos retornados pelo JOIN feito no backend.
function montarTabela(lista){
    document.getElementById('tabela').innerHTML = lista.map(item => `
        <tr>
            <td>${item.id_agendamentos}</td>
            <td>${item.nomeProfessor}</td>
            <td>${formatarData(item.dataEhorario)}</td>
            <td>${formatarHora(item.dataEhorario)}</td>
            <td>${item.filho_nome}</td>
            <td>${formatarData(item.filho_nascimento)}</td>
            <td>${item.filho_nivel}</td>
            <td>${item.responsavel_nome}</td>
            <td>${mascararCpf(item.responsavel_cpf)}</td>
            <td>${item.responsavel_email}</td>
            <td>${item.responsavel_telefone}</td>
            <td>
                <button onclick="editarData(${item.id_agendamentos})">Alterar data</button>
            </td>
        </tr>
    `).join('');
}

// Converte AAAA-MM-DD em DD/MM/AAAA para a apresentação na tabela.
function formatarData(data){
    const [ano, mes, dia] = data.substring(0, 10).split('-');
    return `${dia}/${mes}/${ano}`;
}

// Extrai HH:MM do valor DATETIME completo.
function formatarHora(dataEhorario){
    return dataEhorario.substring(11, 16);
}

// Oculta parte do CPF antes de mostrá-lo na tabela (máscara visual simples).
function mascararCpf(cpf){
    return cpf ? '***' + cpf.substring(3, 11) + '-**' : '';
}

// Busca o agendamento e pede uma nova data e horário ao usuário.
async function editarData(id){
    const atual = await buscarJson(`/agendamentos/${id}`);

    const data = prompt('Nova data (AAAA-MM-DD)', atual.dataEhorario.substring(0, 10));
    if(data == null) return; // Cancelar não salva a alteração.

    const horario = prompt('Horário (HH:MM)', atual.dataEhorario.substring(11, 16));
    if(horario == null) return;

    // Recombina data e hora em um DATETIME e envia para PUT /agendamentos/:id.
    await enviar(`/agendamentos/${id}`, 'PUT', { dataEhorario: `${data} ${horario}:00` });
    listar(); // Recarrega a lista, que o servidor devolve ordenada pela data.
}
