const $ = (seletor) => document.querySelector(seletor);

const telaInicio = $('#tela-inicio');
const telaCheckin = $('#tela-checkin');
const telaHistorico = $('#tela-historico');
const form = $('#form-habitos');
const listaRegistros = $('#lista-registros');
const temaBotao = $('#tema-botao');

// [IA #06] Consultei o Gemini sobre como evitar que o app quebre se o localStorage estiver vazio ou corrompido; envolvi o JSON.parse em try/catch.
function carregarDados() {
  try {
    return JSON.parse(localStorage.getItem('checkins_habitos')) || [];
  } catch {
    return [];
  }
}

let registros = carregarDados();

function abrirTela(telaAtiva) {
  telaInicio.hidden = telaAtiva !== telaInicio;
  telaCheckin.hidden = telaAtiva !== telaCheckin;
  telaHistorico.hidden = telaAtiva !== telaHistorico;
}

if (localStorage.getItem('tema_escuro') === 'true') {
  document.body.classList.add('tema-escuro');
  temaBotao.textContent = 'Tema Claro';
}

temaBotao.addEventListener('click', () => {
  const escuro = document.body.classList.toggle('tema-escuro');
  temaBotao.textContent = escuro ? 'Tema Claro' : 'Tema Escuro';
  localStorage.setItem('tema_escuro', escuro);
});

// [IA #08] Consultei o Gemini sobre fuso horário em Date e contagem de sequência; usei split("-") e dividi a diferença de datas por 86400000.
const paraDataLocal = (iso) => {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
};

const formatarDataBR = (iso) => paraDataLocal(iso).toLocaleDateString('pt-BR');

// [IA #07] Consultei o Gemini para prevenir injeção de HTML (XSS) ao usar template literals com innerHTML; criei a função escaparHTML.
const escaparHTML = (texto) =>
  texto.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

$('#botao-checkin-do-dia').addEventListener('click', () => {
  const hoje = new Date();
  $('#local-data').value = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
  $('#mensagem-erro').textContent = '';
  abrirTela(telaCheckin);
});

$('#botao-ver-historico').addEventListener('click', () => {
  renderizarLista();
  abrirTela(telaHistorico);
});

$('#botao-voltar-checkin').addEventListener('click', () => {
  form.reset();
  abrirTela(telaInicio);
});

$('#botao-voltar-historico').addEventListener('click', () => {
  abrirTela(telaInicio);
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const erroEl = $('#mensagem-erro');
  erroEl.textContent = '';

  const data = $('#local-data').value;
  const estudo = parseFloat($('#local-estudo').value);
  const sono = parseFloat($('#local-sono').value);
  const agua = parseFloat($('#local-agua').value);
  const exercicio = $('#local-exercicio').checked;
  const obs = $('#local-obs').value.trim();

  if (!data || isNaN(estudo) || isNaN(sono) || isNaN(agua) || estudo < 0 || sono < 0 || agua < 0) {
    erroEl.textContent = 'Preencha todos os campos obrigatórios com valores válidos.';
    return;
  }

  const idx = registros.findIndex((r) => r.data === data);
  const item = { id: idx !== -1 ? registros[idx].id : Date.now(), data, estudo, sono, agua, exercicio, obs };

  if (idx !== -1) registros[idx] = item;
  else registros.push(item);

  registros.sort((a, b) => b.data.localeCompare(a.data));
  salvarEAtualizar();

  form.reset();
  abrirTela(telaHistorico);
});

const contarMetas = (r) =>
  (r.estudo >= 1) + (r.sono >= 7) + (r.agua >= 2) + (r.exercicio ? 1 : 0);

function atualizarResumo() {
  const semana = registros.slice(0, 7);
  const qtd = Math.max(semana.length, 1);

  $('#resumo-estudo').textContent = `${(semana.reduce((s, r) => s + r.estudo, 0) / qtd).toFixed(1)} h`;
  $('#resumo-sono').textContent = `${(semana.reduce((s, r) => s + r.sono, 0) / qtd).toFixed(1)} h`;
  $('#resumo-hidratacao').textContent = `${(semana.reduce((s, r) => s + r.agua, 0) / qtd).toFixed(1)} L`;

  const qtdExercicios = semana.filter((r) => r.exercicio).length;
  $('#resumo-exercicio').textContent = qtdExercicios === 1 ? '1 vez' : `${qtdExercicios} vezes`;

  let seq = 0;
  if (registros.length > 0) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const diffHoje = Math.round((hoje - paraDataLocal(registros[0].data)) / 86400000);

    if (diffHoje === 0 || diffHoje === 1) {
      seq = 1;
      for (let i = 0; i < registros.length - 1; i++) {
        const diff = Math.round((paraDataLocal(registros[i].data) - paraDataLocal(registros[i + 1].data)) / 86400000);
        if (diff === 1) seq++;
        else break;
      }
    }
  }

  $('#resumo-sequencia').textContent = seq === 1 ? '1 Dia' : `${seq} Dias`;
}

function criarCardItem(r) {
  const metas = contarMetas(r);
  const completo = metas === 4;
  return `
    <article class="card-checkin">
      <div class="card-cabecalho">
        <h3>${formatarDataBR(r.data)}</h3>
        <span class="${completo ? 'completo' : ''}">${completo ? '4/4 Metas' : 'Check-in'}</span>
      </div>
      <ul class="pilulas-habitos">
        <li>Estudo: ${r.estudo.toFixed(1)}h</li>
        <li>Sono: ${r.sono.toFixed(1)}h</li>
        <li>Água: ${r.agua.toFixed(1)}L</li>
        <li>Exercício: ${r.exercicio ? 'Sim' : 'Não'}</li>
      </ul>
      <p class="card-nota">${r.obs ? escaparHTML(r.obs) : 'Sem observações registradas.'}</p>
      <div class="card-rodape">
        <span>${metas}/4 metas atingidas</span>
        <button type="button" class="btn-excluir" data-acao="excluir" data-id="${r.id}">Excluir</button>
      </div>
    </article>`;
}

function renderizarLista() {
  const busca = $('#local-busca').value.toLowerCase().trim();
  const cat = $('#filtro-categoria').value;

  const filtrados = registros.filter((r) => {
    const bateTexto = formatarDataBR(r.data).includes(busca) || r.obs.toLowerCase().includes(busca);
    if (!bateTexto) return false;
    if (cat === 'completo') return contarMetas(r) === 4;
    if (cat === 'exercicio') return r.exercicio;
    if (cat === 'sono-bom') return r.sono >= 7;
    if (cat === 'meta-agua') return r.agua >= 2;
    return true;
  });

  listaRegistros.innerHTML = filtrados.length
    ? filtrados.map(criarCardItem).join('')
    : '<p class="card-nota">Nenhum check-in encontrado.</p>';
}

// [IA #09] Consultei o Gemini sobre delegação de eventos em botões criados dinamicamente; usei closest('button[data-acao="excluir"]') e e.stopPropagation().
listaRegistros.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-acao="excluir"]');
  if (btn) {
    e.stopPropagation();
    registros = registros.filter((r) => r.id !== Number(btn.dataset.id));
    salvarEAtualizar();
  }
});

$('#local-busca').addEventListener('input', renderizarLista);
$('#filtro-categoria').addEventListener('change', renderizarLista);

function salvarEAtualizar() {
  localStorage.setItem('checkins_habitos', JSON.stringify(registros));
  atualizarResumo();
  renderizarLista();
}

atualizarResumo();
renderizarLista();