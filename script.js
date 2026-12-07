// =========================================================
// 0. CONEXÃO COM O SUPABASE
// =========================================================
const SUPABASE_URL = 'https://lbitnzlqswandimarczg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sYqi0iyrLVRQ91WHoJ3H7Q_8G086stf';

let supabaseClient = null;
if (window.supabase) {
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    console.log('✅ Cliente Supabase inicializado.');
  } catch (err) {
    console.error('❌ Erro ao inicializar o Supabase:', err);
  }
} else {
  console.error('❌ Biblioteca do Supabase não encontrada. Verifique o <script> no HTML.');
}

const mainContainer = document.querySelector('.main-content');

function rolarAoTopo(suave) {
  if (mainContainer) mainContainer.scrollTo({ top: 0, behavior: suave ? 'smooth' : 'auto' });
  window.scrollTo({ top: 0 });
}

// =========================================================
// 1. SLIDES (CARROSSEL)
// =========================================================
document.querySelectorAll('[data-slide]').forEach((slide) => {
  const itens = slide.querySelectorAll('.slide-item');
  const indicadoresContainer = slide.querySelector('.slide-indicadores');
  let atual = 0;
  let intervalo;
  let startX = 0;
  let endX = 0;

  if (indicadoresContainer && itens.length > 0) {
    itens.forEach((_, index) => {
      const ponto = document.createElement('button');
      ponto.className = 'slide-ponto' + (index === 0 ? ' ativo' : '');
      ponto.setAttribute('aria-label', `Imagem ${index + 1}`);
      ponto.addEventListener('click', () => { mostrar(index); reiniciar(); });
      indicadoresContainer.appendChild(ponto);
    });
  }

  function mostrar(i) {
    if (i < 0) i = itens.length - 1;
    if (i >= itens.length) i = 0;
    itens.forEach((item, idx) => item.classList.toggle('ativo', idx === i));
    if (indicadoresContainer) {
      indicadoresContainer.querySelectorAll('.slide-ponto').forEach((ponto, idx) => ponto.classList.toggle('ativo', idx === i));
    }
    atual = i;
  }
  function proxima() { mostrar(atual + 1); }
  function reiniciar() {
    clearInterval(intervalo);
    if (itens.length > 1) intervalo = setInterval(proxima, 5000);
  }
  reiniciar();

  slide.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; endX = startX; clearInterval(intervalo); }, { passive: true });
  slide.addEventListener('touchmove', (e) => { endX = e.touches[0].clientX; }, { passive: true });
  slide.addEventListener('touchend', () => {
    if (startX - endX > 50) proxima();
    else if (endX - startX > 50) mostrar(atual - 1);
    startX = 0; endX = 0; reiniciar();
  });
});

// =========================================================
// 2. NAVEGAÇÃO DO DASHBOARD E BOLINHA MOBILE
// =========================================================
const navItems = document.querySelectorAll('[data-target]');
const pages = document.querySelectorAll('.dashboard-page');
const navIndicator = document.querySelector('.nav-indicator');
const sidebarNav = document.querySelector('.sidebar-nav');

function atualizarIndicadorNav() {
  if (window.innerWidth <= 768 && navIndicator && sidebarNav) {
    const activeItem = sidebarNav.querySelector('.nav-item.active');
    if (activeItem) {
      const itemRect = activeItem.getBoundingClientRect();
      const navRect = sidebarNav.getBoundingClientRect();
      // Calcula o centro do botão ativo e subtrai metade da largura da bolinha (22px)
      const leftPos = itemRect.left - navRect.left + (itemRect.width / 2) - 22; 
      navIndicator.style.transform = `translateY(-50%) translateX(${leftPos}px)`;
    }
  }
}

navItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => nav.classList.remove('active'));
    if (!item.classList.contains('sidebar-logo')) item.classList.add('active');
    pages.forEach(page => page.classList.remove('active'));
    const targetPage = document.getElementById(item.getAttribute('data-target'));
    if (targetPage) targetPage.classList.add('active');
    rolarAoTopo(false);
    atualizarIndicadorNav(); // Move a bolinha ao clicar
  });
});

window.addEventListener('resize', atualizarIndicadorNav);
setTimeout(atualizarIndicadorNav, 100); // Ajusta na primeira carga

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
});

// =========================================================
// 3. GRÁFICOS E DADOS (HOME)
// =========================================================
const graficosConfig = {
  '7,1%':      { titulo: 'Taxa de Analfabetismo',            unidade: '%',     fonte: 'IBGE - PNAD Contínua', link: 'https://www.ibge.gov.br/estatisticas/sociais/educacao/17270-pnad-continua.html', tipo: 'bar',      labels: ['Brancos', 'Pretos/Pardos'], data: [3.2, 7.1],   max: 10 },
  '14,1 p.p.': { titulo: 'Aprendizado Adequado (Português)', unidade: '%',     fonte: 'Saeb/Inep',            link: 'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/saeb', tipo: 'bar',      labels: ['Brancos', 'Pretos/Pardos'], data: [45.6, 31.5], max: 50 },
  '9,2 anos':  { titulo: 'Média de Anos de Estudo',          unidade: ' anos', fonte: 'IBGE - PNAD Contínua', link: 'https://www.ibge.gov.br/estatisticas/sociais/educacao/17270-pnad-continua.html', tipo: 'bar',      labels: ['Brancos', 'Pretos/Pardos'], data: [10.8, 9.2],  max: 12 },
  '55%':       { titulo: 'Perfil Racial dos Docentes',       unidade: '%',     fonte: 'Censo Escolar/Inep',   link: 'https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/censo-escolar', tipo: 'doughnut', labels: ['Brancos', 'Pretos/Pardos'], data: [55, 45] }
};

const normalizarChave = s => String(s).replace(/\s+/g, '').replace(/\./g, ',').toLowerCase();
const graficosPorChave = Object.fromEntries(Object.entries(graficosConfig).map(([k, v]) => [normalizarChave(k), v]));
const buscarConfigGrafico = numero => graficosPorChave[normalizarChave(numero)] || null;

const PALETA = { creme: '#f2e9d8', ocre: '#c8932b', muted: '#aa9f8c' };
let currentChart = null;

function configurarChartPadrao() {
  if (typeof Chart === 'undefined') return;
  Chart.defaults.color = PALETA.muted;
  Chart.defaults.font.family = 'Inter, sans-serif';
  Chart.defaults.plugins.tooltip.backgroundColor = PALETA.ocre;
  Chart.defaults.plugins.tooltip.titleColor = '#14110e';
  Chart.defaults.plugins.tooltip.bodyColor = '#14110e';
}

const formatarNumero = v => Number(v).toLocaleString('pt-BR');

function renderizarGraficoNoModal(config) {
  const canvas = document.getElementById('canvas-modal');
  const erro = document.getElementById('grafico-erro');
  if (currentChart) { currentChart.destroy(); currentChart = null; }

  if (typeof Chart === 'undefined') { canvas.hidden = true; erro.hidden = false; return; }
  canvas.hidden = false; erro.hidden = true;
  configurarChartPadrao();

  const un = config.unidade || '';
  const valorDe = c => (typeof c.parsed === 'object' ? c.parsed.y : c.parsed);
  const tooltip = { callbacks: { label: c => ` ${c.label}: ${formatarNumero(valorDe(c))}${un}` } };

  if (config.tipo === 'bar') {
    currentChart = new Chart(canvas, {
      type: 'bar',
      data: { labels: config.labels, datasets: [{ data: config.data, backgroundColor: [PALETA.creme, PALETA.ocre], borderRadius: 6, maxBarThickness: 90 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        layout: { padding: { top: 28 } },
        plugins: { legend: { display: false }, tooltip },
        scales: {
          x: { grid: { display: false }, ticks: { color: PALETA.creme, font: { size: 14 } } },
          y: { beginAtZero: true, max: config.max, grid: { color: 'rgba(242,233,216,.07)' }, ticks: { color: PALETA.muted, callback: v => v + un } }
        }
      }
    });
  } else {
    currentChart = new Chart(canvas, {
      type: 'doughnut',
      data: { labels: config.labels, datasets: [{ data: config.data, backgroundColor: [PALETA.creme, PALETA.ocre], borderColor: '#1c1814', borderWidth: 3, hoverOffset: 10 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { tooltip, legend: { position: 'bottom', labels: { color: PALETA.creme, padding: 20 } } } }
    });
  }
}

function abrirGrafico(config) {
  document.getElementById('titulo-grafico').textContent = config.titulo;
  const fonte = document.getElementById('fonte-grafico');
  fonte.innerHTML = `Fonte: <a href="${config.link}" target="_blank" rel="noopener">${config.fonte}</a>`;
  renderizarGraficoNoModal(config);
  document.getElementById('modal-grafico').classList.add('active');
}

const dadosEstatisticasFallback = [
  { numero: '7,1%',      descricao: 'das pessoas pretas ou pardas são analfabetas, contra 3,2% das brancas.',                                       fonte: 'IBGE - PNAD Contínua', ano: '2023' },
  { numero: '14,1 p.p.', descricao: 'é a diferença percentual no aprendizado adequado em Língua Portuguesa entre estudantes brancos e pretos/pardos.', fonte: 'Saeb/Inep',            ano: '2023' },
  { numero: '9,2 anos',  descricao: 'é a média de anos de estudo da população preta ou parda, contra 10,8 anos da população branca.',                  fonte: 'IBGE - PNAD Contínua', ano: '2023' },
  { numero: '55%',       descricao: 'dos docentes da educação básica se declaram brancos, enquanto 45% se declaram pretos ou pardos.',                 fonte: 'Censo Escolar/Inep',   ano: '2023' }
];

const listaDados = document.getElementById('lista-dados');
if (listaDados) {
  function renderizarCartoesDados(dados) {
    listaDados.innerHTML = '';
    dados.forEach(item => {
      const cartao = document.createElement('article');
      cartao.className = 'cartao-dado';
      const config = buscarConfigGrafico(item.numero);
      cartao.innerHTML = `
        <p class="dado-numero">${item.numero}</p>
        <p class="dado-descricao">${item.descricao}</p>
        <p class="dado-fonte">
          <a href="${config ? config.link : '#'}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${config ? config.fonte : item.fonte}</a>
          <span>${item.ano}</span>
        </p>`;
      if (config) cartao.addEventListener('click', () => abrirGrafico(config));
      else cartao.classList.add('sem-grafico');
      listaDados.appendChild(cartao);
    });
  }

  fetch('data/dados.json')
    .then(r => { if (!r.ok) throw new Error('JSON não encontrado'); return r.json(); })
    .then(json => {
      if (json && Array.isArray(json.dados) && json.dados.length) renderizarCartoesDados(json.dados);
      else throw new Error('JSON vazio');
    })
    .catch(() => renderizarCartoesDados(dadosEstatisticasFallback));
}

if (document.getElementById('fechar-modal')) {
  document.getElementById('fechar-modal').addEventListener('click', () => document.getElementById('modal-grafico').classList.remove('active'));
}

// =========================================================
// 4. LIVROS
// =========================================================
const livrosData = [
  { titulo: "A Cor de Coraline", autora: "Alexandre Rampazo", editora: "Rocco Pequenos Leitores", ano: "2017", capa: "assets/capas/cor-de-coraline.jpg", resenhaTexto: "Coraline ouve do amigo Pedrinho o pedido “me empresta o lápis cor de pele?” e fica intrigada: qual é, afinal, a cor da pele? Ao revisitar sua caixa de lápis, ela descobre que cada tom é bonito e que é a diversidade que dá beleza ao mundo. Vencedor do Selo Seleção Cátedra 10 Unesco e finalista do Prêmio Jabuti 2018, o livro de Alexandre Rampazo propõe uma conversa sensível sobre identidade, diversidade e pertencimento desde a primeira infância.", linkAmazon: "https://www.amazon.com.br/cor-Coraline-Alexandre-Rampazo/dp/6589642028/" },
  { titulo: "O Pequeno Príncipe Preto", autora: "Rodrigo França", editora: "Nova Fronteira", ano: "2020", capa: "assets/capas/pequeno-principe-preto.jpg", resenhaTexto: "Em um minúsculo planeta, o Pequeno Príncipe Preto vive ao lado de sua única companheira, uma árvore Baobá. Quando as ventanias chegam, ele viaja por outros planetas espalhando amor e empatia. Adaptação de uma peça infantil de Rodrigo França, o livro celebra a importância de valorizar quem somos e de onde viemos, mostrando a força dos laços de afeto e da coletividade.", linkAmazon: "https://www.amazon.com.br/pequeno-pr%C3%ADncipe-preto-Rodrigo-Fran%C3%A7a-ebook/dp/B084CX1YYD/" },
  { titulo: "Amor de Cabelo", autora: "Matthew A. Cherry", editora: "Galerinha Record", ano: "2020", capa: "assets/capas/amor-de-cabelo.jpg", resenhaTexto: "A obra Amor de Cabelo, de Matthew A. Cherry, é ideal para trabalhar a educação antirracista infantil por apresentar, de maneira recreativa e acessível, a construção da autoestima e a valorização da identidade negra. Nessa perspectiva, pode estimular crianças negras a reconhecerem seus cabelos, traços e características como elementos de sua identidade e cultura.", linkAmazon: "https://www.amazon.com.br/dp/8501119768" },
  { titulo: "Ave Alegria", autora: "Sylvia Orthof", editora: "Gaia Editora", ano: "2014", capa: "assets/capas/ave-alegria.jpg", resenhaTexto: "Recomendamos o livro Ave Alegria, de Sylvia Orthof, para ser utilizado como recurso para a educação antirracista infantil por apresentar, de maneira lúdica e acessível às crianças, valores relacionados à justiça, à igualdade e à diversidade cultural. A partir desses princípios, a obra pode ser trabalhada sob uma ótica antirracista, estimulando crianças a reconhecer diferentes culturas e identidades negras não valorizadas.", linkAmazon: "https://www.amazon.com.br/dp/8575554387" },
  { titulo: "Lá no Rio Matapi", autora: "Anna Claudia Ramos e Layla Ramos Campelo", editora: "Leiturinha", ano: "2025", capa: "assets/capas/la-no-rio-matapi.jpg", resenhaTexto: "O livro acompanha Binho em sua rotina às margens do Rio Matapi, apresentando um cotidiano marcado pelo contato com a natureza, pelas brincadeiras e pela convivência familiar. Ao longo da narrativa, a criança conhece diferentes momentos do dia do personagem, desde o despertar até a hora de dormir, acompanhando suas descobertas e experiências. Com ilustrações de Thai Rodrigues, a obra valoriza a infância, a relação com o ambiente natural e elementos da cultura amazônica, aproximando os pequenos leitores de uma realidade repleta de afetividade, simplicidade e descobertas.", linkAmazon: "https://www.mercadolivre.com.br/livro-la-no-rio-matapi--original-leiturinha/up/MLBU4130761208" },
  { titulo: "Menina Bonita do Laço de Fita", autora: "Ana Maria Machado", editora: "Ática", ano: "2011", capa: "assets/capas/menina-bonita.jpg", resenhaTexto: "A narrativa apresenta uma menina negra que desperta a admiração de um coelho branco, que deseja ter uma filha com a mesma aparência dela. Curioso para descobrir o segredo de sua cor, ele faz diversas perguntas à menina, que inventa diferentes explicações para sua pele. A história aborda a valorização da identidade negra, a beleza da diversidade e a importância da representatividade desde a infância. Por meio de uma narrativa delicada e de ilustrações marcantes, Ana Maria Machado constrói uma obra que permite trabalhar questões de identidade, respeito às diferenças e valorização das características individuais.", linkAmazon: "https://www.amazon.com.br/dp/8508147597" }
];

const livrosGrid = document.getElementById('livros-grid');
if (livrosGrid) {
  livrosData.forEach((livro) => {
    const card = document.createElement('div');
    card.className = 'livro-card';
    card.innerHTML = `<img src="${livro.capa}" alt="Capa de ${livro.titulo}" onerror="this.style.display='none'; this.parentElement.insertAdjacentHTML('afterbegin','<div style=&quot;width:100%;aspect-ratio:2/3;display:flex;align-items:center;justify-content:center;background:var(--surface-2);border-radius:3px;margin-bottom:12px;padding:10px;text-align:center;font-size:0.8rem;color:var(--text-muted);&quot;>${livro.titulo.replace(/"/g,'&quot;')}</div>')"><h4>${livro.titulo}</h4><p>${livro.autora}</p>`;
    card.addEventListener('click', () => {
      document.getElementById('modal-livro-capa').src = livro.capa;
      document.getElementById('modal-livro-titulo').innerText = livro.titulo;
      document.getElementById('modal-livro-autor').innerText = livro.autora;
      document.getElementById('modal-livro-editora').innerText = livro.editora;
      document.getElementById('modal-livro-ano').innerText = livro.ano;
      document.getElementById('modal-livro-resenha-texto').innerText = livro.resenhaTexto;
      document.getElementById('modal-livro-amazon').href = livro.linkAmazon;
      document.getElementById('modal-livro').classList.add('active');
    });
    livrosGrid.appendChild(card);
  });
}
if (document.getElementById('fechar-modal-livro')) {
  document.getElementById('fechar-modal-livro').addEventListener('click', () => document.getElementById('modal-livro').classList.remove('active'));
}

// =========================================================
// 5. CINEBLUES
// =========================================================
const filmesData = [
  { id: 0, titulo: "Histórias Cruzadas", ano: "2011", direcao: "Tate Taylor", genero: "Drama", classificacao: "12 anos", poster: "assets/filmes/historias-cruzadas.jpg", imagemFundo: "assets/filmes/historias-cruzadas-ho.jpeg", sinopse: "Uma jovem escritora decide entrevistar as mulheres negras que passaram a vida cuidando de famílias brancas nos anos 60. O que começa como um projeto de escrita se transforma em um ato de coragem e amizade.", temas: "Racismo estrutural, segregação, o papel da mulher negra na sociedade e a importância da escuta.", exibido: true, infantil: false },
  { id: 1, titulo: "Corra!", ano: "2017", direcao: "Jordan Peele", genero: "Suspense / Terror", classificacao: "16 anos", poster: "assets/filmes/corra.jpg", imagemFundo: "assets/filmes/corra-ho.jpg", sinopse: "Chris, um jovem negro, vai passar o fim de semana na casa dos pais de sua namorada branca. O que parecia ser uma recepção calorosa logo se revela um pesadelo perturbador sobre apropriação cultural e racismo velado.", temas: "Apropriação cultural, racismo velado, hipocrisia da sociedade liberal e o horror do racismo cotidiano.", exibido: true, infantil: false },
  { id: 2, titulo: "A Princesa e o Sapo", ano: "2009", direcao: "Ron Clements, John Musker", genero: "Animação / Infantil", classificacao: "Livre", poster: "assets/filmes/princesa-e-o-sapo.jpg", imagemFundo: "assets/filmes/princesa-e-o-sapo-ho.jpeg", sinopse: "Tiana é uma jovem negra de Nova Orleans que trabalha duro para realizar seu sonho de abrir um restaurante. Ao beijar um príncipe transformado em sapo, ela embarca em uma aventura que mudará sua vida.", temas: "Representatividade negra, empoderamento feminino, cultura de Nova Orleans, valorização do trabalho.", exibido: false, infantil: true },
  { id: 3, titulo: "Kiriku e a Feiticeira", ano: "1998", direcao: "Michel Ocelot", genero: "Animação / Infantil", classificacao: "Livre", poster: "assets/filmes/kiriku.jpg", imagemFundo: "assets/filmes/kiriku-ho.jpeg", sinopse: "Na África Ocidental, um bebê nasce falando e andando. Kiriku, um menino minúsculo e muito veloz, decide enfrentar a temida feiticeira Karabá para salvar sua aldeia.", temas: "Mitologia africana, ancestralidade, coragem, resistência e a força da comunidade.", exibido: false, infantil: true },
  { id: 4, titulo: "Cada um na sua casa", ano: "2020", direcao: "Kris Pearn, Cory Evans", genero: "Animação / Infantil", classificacao: "Livre", poster: "assets/filmes/cada-um-na-sua-casa.jpg", imagemFundo: "assets/filmes/cada-um-na-sua-casa-ho.jpeg", sinopse: "Cansados da negligência dos pais, os irmãos Willoughby criam um plano para se livrar deles. Durante a jornada, eles encontram uma nova família e aprendem sobre empatia e afeto.", temas: "Diversidade familiar, empatia, quebra de ciclos tóxicos e a importância do afeto.", exibido: false, infantil: true }
];

const cineGridExibidos = document.getElementById('cine-grid-exibidos');
const cineGridInfantil = document.getElementById('cine-grid-infantil');
const cineHero = document.getElementById('cine-hero');
let filmeAtualId = 0; 

function atualizarHero(filme) {
  document.getElementById('hero-titulo').innerText = filme.titulo;
  document.getElementById('hero-meta').innerText = `${filme.ano} · ${filme.genero} · ${filme.classificacao}`;
  document.getElementById('hero-sinopse').innerText = filme.sinopse;
  if(filme.imagemFundo) cineHero.style.backgroundImage = `url('${filme.imagemFundo}')`;
  else cineHero.style.backgroundImage = `linear-gradient(to right, var(--bg) 0%, rgba(20,17,14,0.5) 100%)`; 
  document.getElementById('hero-selo').style.display = filme.exibido ? 'inline-block' : 'none';
  filmeAtualId = filme.id;
}

if (cineGridExibidos && cineGridInfantil) {
  filmesData.forEach((filme) => {
    const card = document.createElement('div');
    card.className = 'filme-card-netflix';
    card.innerHTML = `${filme.exibido ? '<div class="selo-card-exibido">Já Exibido</div>' : ''}<img src="${filme.poster}" alt="Pôster de ${filme.titulo}" onerror="this.src='https://via.placeholder.com/300x450/111/FFF?text=Falta+Foto'">`;
    card.addEventListener('click', () => { atualizarHero(filme); rolarAoTopo(true); });
    if (filme.infantil) cineGridInfantil.appendChild(card);
    else cineGridExibidos.appendChild(card);
  });
  atualizarHero(filmesData.find(f => f.exibido));
}

if (document.getElementById('btn-hero-detalhes')) {
  document.getElementById('btn-hero-detalhes').addEventListener('click', () => {
    const filme = filmesData.find(f => f.id === filmeAtualId);
    document.getElementById('modal-filme-poster').src = filme.poster;
    document.getElementById('modal-filme-titulo').innerText = filme.titulo;
    document.getElementById('modal-filme-ano').innerText = filme.ano;
    document.getElementById('modal-filme-direcao').innerText = filme.direcao;
    document.getElementById('modal-filme-classificacao').innerText = filme.classificacao;
    document.getElementById('modal-filme-sinopse').innerText = filme.sinopse;
    document.getElementById('modal-filme-temas').innerText = filme.temas;
    document.getElementById('modal-filme-selo').style.display = filme.exibido ? 'block' : 'none';
    document.getElementById('modal-filme').classList.add('active');
  });
}
if (document.getElementById('fechar-modal-filme')) {
  document.getElementById('fechar-modal-filme').addEventListener('click', () => document.getElementById('modal-filme').classList.remove('active'));
}

// =========================================================
// 6. LÓGICA DO QUIZ
// =========================================================
const perguntasQuiz = [
  { id: 1, texto: "Imagine que seu filho, de 3 anos, participa de uma atividade recreativa na escola. Você percebe que ele foi escolhido para usar uma máscara de macaco enquanto os colegas cantavam uma música associando-o ao animal. A escola diz que é brincadeira, mas ele ficou constrangido. O que você faria?", opcoes: [{ letra: "A", texto: "Conversaria primeiro com meu filho e aguardaria a oportunidade de entender melhor como a atividade foi organizada antes de procurar a escola.", pontos: 0 },{ letra: "B", texto: "Procuraria a professora e questionaria diretamente sua escolha, deixando claro que determinadas brincadeiras podem ultrapassar limites.", pontos: 1 },{ letra: "C", texto: "Solicitaria uma conversa com a coordenação para compreender como esse tipo de atividade é planejado e quais critérios são utilizados.", pontos: 2 },{ letra: "D", texto: "Conversaria com meu filho e levaria a preocupação à coordenação, propondo que a escola reveja a atividade e discuta com os profissionais como representações afetam crianças negras.", pontos: 3 }] },
  { id: 2, texto: "Imagine que é seu primeiro dia em um novo emprego. Durante o expediente, uma colega faz um comentário sobre sua presença, dizendo que você está 'escurecendo a loja'. Algumas pessoas escutam, mas ninguém se manifesta. Como você lidaria?", opcoes: [{ letra: "A", texto: "Continuaria minhas atividades normalmente, observando como a colega se comporta antes de decidir se vale a pena conversar.", pontos: 0 },{ letra: "B", texto: "Aproveitaria o momento para perguntar à colega o que ela quis dizer com aquela expressão, deixando que explique diante das pessoas presentes.", pontos: 1 },{ letra: "C", texto: "Procuraria conversar com a colega em outro momento, explicando como interpretei sua fala e tentando compreender se ela percebeu o significado.", pontos: 2 },{ letra: "D", texto: "Abordaria o comentário naquele momento, explicando por que a expressão é problemática, e procuraria entender como a empresa lida com situações desse tipo.", pontos: 3 }] },
  { id: 3, texto: "Você está em um shopping com dois amigos negros. Uma segurança se aproxima de você e pergunta se eles estão incomodando ou pedindo dinheiro. Seus amigos ficam constrangidos. Como você reagiria?", opcoes: [{ letra: "A", texto: "Responderia à segurança que estamos juntos e continuaria o passeio, deixando para conversar com meus amigos sobre o ocorrido em outro momento.", pontos: 0 },{ letra: "B", texto: "Perguntaria à segurança por que ela direcionou aquela pergunta especificamente a mim, já que meus amigos não apresentavam comportamento diferente dos demais.", pontos: 1 },{ letra: "C", texto: "Conversaria com meus amigos sobre o episódio e procuraria saber se eles já passaram por situações semelhantes naquele estabelecimento antes de decidir como proceder.", pontos: 2 },{ letra: "D", texto: "Questionaria a abordagem, explicaria que meus amigos estavam sendo tratados de forma diferente e procuraria a administração para relatar o episódio.", pontos: 3 }] },
  { id: 4, texto: "Você trabalha como vendedor ambulante e depende disso para viver. Durante o trabalho, policiais abordam você. Você percebe que outros vendedores, em situações semelhantes, não estão recebendo a mesma atenção. O que faria?", opcoes: [{ letra: "A", texto: "Atenderia às solicitações dos policiais e continuaria trabalhando, procurando não comprometer minha atividade por uma situação cuja motivação ainda não conheço.", pontos: 0 },{ letra: "B", texto: "Perguntaria aos policiais por que outros vendedores não estão recebendo o mesmo tratamento e exigiria uma explicação sobre os critérios utilizados.", pontos: 1 },{ letra: "C", texto: "Conversaria com outros trabalhadores da região para comparar experiências e entender se aquela diferença de tratamento também acontece com outras pessoas.", pontos: 2 },{ letra: "D", texto: "Procuraria compreender os critérios, buscaria informações sobre meus direitos e, caso identificasse discriminação, registraria o ocorrido e procuraria os órgãos responsáveis.", pontos: 3 }] },
  { id: 5, texto: "Para finalizar: Imagine que você e toda a sua família fossem constantemente ofendidos e humilhados por uma vizinha. Como você se sentiria diante dessa situação e o que faria para enfrentá-la?", opcoes: [] }
];

let perguntaAtual = 0;
let pontuacaoTotal = 0;
let respostasUsuario = {};
let classificacaoCasos = {};
let cartaSelecionada = null;

function iniciarQuiz() {
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-perguntas').classList.add('active');
  perguntaAtual = 0; pontuacaoTotal = 0; respostasUsuario = {}; classificacaoCasos = {};
  renderizarPergunta();
}

function renderizarPergunta() {
  const total = perguntasQuiz.length;
  const p = perguntasQuiz[perguntaAtual];
  const container = document.getElementById('pergunta-opcoes');
  const texto = document.getElementById('pergunta-texto');
  const barra = document.getElementById('barra-progresso');
  const progressoTexto = document.getElementById('quiz-progresso-texto');
  const btnAberta = document.getElementById('btn-proxima-aberta');
  
  let porcentagem = Math.round((perguntaAtual / total) * 100);
  document.getElementById('quiz-contador').innerText = `Pergunta ${perguntaAtual + 1} de ${total}`;
  barra.style.width = `${porcentagem}%`;
  if (progressoTexto) progressoTexto.innerText = `${porcentagem}%`;
  
  texto.innerText = p.texto;
  container.innerHTML = '';
  container.classList.remove('travado');
  if(btnAberta) btnAberta.style.display = 'none'; 

  [texto, container].forEach(el => { el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra'); });

  if (p.opcoes.length > 0) {
    p.opcoes.forEach(o => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'opcao-btn';
      btn.innerHTML = `<span class="opcao-letra">${o.letra}</span><span>${o.texto}</span>`;
      btn.addEventListener('click', () => {
        if (container.classList.contains('travado')) return;
        container.classList.add('travado'); btn.classList.add('selecionada');
        pontuacaoTotal += o.pontos; respostasUsuario[p.id] = o.letra; // Agora salva apenas a LETRA (A, B, C ou D)
        if (perguntaAtual + 1 === total) barra.style.width = '100%';
        setTimeout(() => {
          perguntaAtual++;
          if (perguntaAtual < total) renderizarPergunta();
          else iniciarClassificacao();
        }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 150 : 650);
      });
      container.appendChild(btn);
    });
  } else {
    const textarea = document.createElement('textarea');
    textarea.className = 'input-aberto'; textarea.id = 'resposta-aberta'; textarea.placeholder = 'Descreva sua ideia aqui...';
    container.appendChild(textarea);
    btnAberta.style.display = 'inline-flex';
    btnAberta.onclick = () => {
      const resposta = textarea.value.trim();
      if (resposta === '') { alert('Por favor, escreva uma resposta antes de finalizar.'); return; }
      respostasUsuario[p.id] = resposta;
      iniciarClassificacao();
    };
  }
}

// =========================================================
// 7. DRAG AND DROP (CLASSIFICAÇÃO)
// =========================================================
const casos = [
  { id: 'caso1', titulo: 'Máscara de Macaco na Escola' },
  { id: 'caso2', titulo: '"Escurecendo a Loja" na Drogasil' },
  { id: 'caso3', titulo: 'Abordagem em Shopping de Luxo' },
  { id: 'caso4', titulo: 'Violência Policial com Ambulantes' },
  { id: 'caso5', titulo: 'Ofensas de Vizinha contra Família' }
];

function iniciarClassificacao() {
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-classificacao').classList.add('active');
  
  const pool = document.getElementById('casos-pool'); 
  if (pool) pool.innerHTML = ''; 
  
  const zonaRealArea = document.querySelector('#zona-real .drop-area');
  const zonaFicticioArea = document.querySelector('#zona-ficticio .drop-area');
  if (zonaRealArea) zonaRealArea.innerHTML = '';
  if (zonaFicticioArea) zonaFicticioArea.innerHTML = '';

  classificacaoCasos = {};
  cartaSelecionada = null;

  casos.forEach(c => {
    const card = document.createElement('div');
    card.className = 'caso-card'; 
    card.draggable = true; 
    card.id = c.id; 
    card.innerText = c.titulo;
    
    card.addEventListener('dragstart', (e) => { 
      e.dataTransfer.setData('text/plain', c.id); 
      card.classList.add('dragging'); 
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    
    card.addEventListener('click', (e) => {
      e.stopPropagation();
      if (cartaSelecionada === card) {
        card.classList.remove('selecionado');
        cartaSelecionada = null;
      } else {
        if (cartaSelecionada) cartaSelecionada.classList.remove('selecionado');
        card.classList.add('selecionado');
        cartaSelecionada = card;
      }
    });

    if(pool) pool.appendChild(card);
  });

  document.querySelectorAll('.drop-zone').forEach(zone => {
    const cloneZone = zone.cloneNode(true);
    if(zone.parentNode) zone.parentNode.replaceChild(cloneZone, zone);
    
    cloneZone.addEventListener('click', (e) => {
      const cardTarget = e.target.closest('.caso-card');
      
      if (cardTarget && !cartaSelecionada) {
        if(pool) pool.appendChild(cardTarget);
        delete classificacaoCasos[cardTarget.id];
        cardTarget.removeAttribute('data-estado');
        return;
      }

      if (cartaSelecionada) {
        cloneZone.querySelector('.drop-area').appendChild(cartaSelecionada);
        classificacaoCasos[cartaSelecionada.id] = cloneZone.dataset.tipo;
        cartaSelecionada.dataset.estado = cloneZone.dataset.tipo;
        cartaSelecionada.classList.remove('selecionado');
        cartaSelecionada = null;
      }
    });

    cloneZone.addEventListener('dragover', (e) => { e.preventDefault(); cloneZone.classList.add('drag-over'); });
    cloneZone.addEventListener('dragleave', () => cloneZone.classList.remove('drag-over'));
    cloneZone.addEventListener('drop', (e) => {
      e.preventDefault(); cloneZone.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain'); 
      const card = document.getElementById(id);
      if (card) { 
        cloneZone.querySelector('.drop-area').appendChild(card); 
        card.dataset.estado = cloneZone.dataset.tipo; 
        classificacaoCasos[id] = cloneZone.dataset.tipo; 
        card.classList.remove('selecionado');
        if (cartaSelecionada === card) cartaSelecionada = null;
      }
    });
  });

  if(pool) pool.onclick = (e) => {
    if (cartaSelecionada && !e.target.closest('.caso-card')) {
      pool.appendChild(cartaSelecionada);
      delete classificacaoCasos[cartaSelecionada.id];
      cartaSelecionada.removeAttribute('data-estado');
      cartaSelecionada.classList.remove('selecionado');
      cartaSelecionada = null;
    }
  };
}

function mostrarRevelacao() {
  if (Object.keys(classificacaoCasos).length < 5) { alert("Por favor, classifique todos os 5 casos antes de continuar."); return; }
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-revelacao').classList.add('active');
}

function mostrarNoticias() {
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-noticias').classList.add('active');
  rolarAoTopo(true);
}

// =========================================================
// 8. DIAGNÓSTICO E CARTEIRINHA
// =========================================================
const DEFINICOES = {
  'Omissão / Passividade': 'Tendência à omissão: ainda não intervir diante do racismo. Estudar e conversar transformam o silêncio em ação.',
  'Reação Reativa': 'Tendência à reação imediata: você se posiciona. Unir acolhimento e encaminhamentos amplia o efeito.',
  'Reflexão Crítica': 'Tendência à reflexão: você compreende como o racismo age. O próximo passo é a ação coletiva.',
  'Ação Antirracista Consciente': 'Tendência à ação: você une posicionamento, acolhimento e encaminhamento. Siga multiplicando.'
};

const MAPA_PERFIS_SUPABASE = {
  'Omissão / Passividade': 'Omissao',
  'Reação Reativa': 'Reacao',
  'Reflexão Crítica': 'Reflexao',
  'Ação Antirracista Consciente': 'Acao'
};

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

async function buscarRecomendacoes(perfilTexto) {
  const perfilChave = MAPA_PERFIS_SUPABASE[perfilTexto] || 'Omissao';
  if (!supabaseClient) { console.error("❌ Cliente Supabase não inicializado."); return null; }

  try {
    const { data, error } = await supabaseClient
      .from('recomendacoes')
      .select('*')
      .eq('perfil', perfilChave)
      .eq('ativo', true);

    if (error) throw error;

    if (!data || data.length === 0) return null;

    const sorteadas = shuffleArray([...data]).slice(0, 3);
    return sorteadas.map(item => ({
      tipo: item.tipo.charAt(0).toUpperCase() + item.tipo.slice(1).toLowerCase(),
      titulo: item.titulo,
      autor: item.autor,
      justificativa: item.justificativa
    }));
  } catch (err) {
    console.error("❌ ERRO no Supabase:", err.message);
    return null;
  }
}

async function mostrarDiagnostico() {
  let perfil = ""; let textoFeedback = "";

  if (pontuacaoTotal <= 4) { perfil = "Omissão / Passividade"; textoFeedback = "Você tende a não intervir diante de situações de racismo, possivelmente por medo do conflito ou por não saber como agir. Segundo Silvio Almeida, a omissão fortalece o racismo estrutural. O próximo passo é buscar letramento e entender que o silêncio também é uma escolha."; } 
  else if (pontuacaoTotal <= 8) { perfil = "Reação Reativa"; textoFeedback = "Você não se cala, o que é importante! Porém, suas reações podem ser impulsivas e gerar mais conflito. Como aponta Eliane Cavalleiro, a prática antirracista exige acolhimento e reflexão. Tente focar na educação antes de gritar ou acusar."; } 
  else if (pontuacaoTotal <= 12) { perfil = "Reflexão Crítica"; textoFeedback = "Você percebe o racismo e tenta agir, mas muitas vezes de forma indireta. Nilma Lino Gomes destaca a importância de sair do campo da reflexão para a ação coletiva. Tente se posicionar mais na hora dos fatos e mobilizar a escola e o trabalho."; } 
  else { perfil = "Ação Antirracista Consciente"; textoFeedback = "Parabéns! Você compreende que a educação antirracista exige intervenção ativa, acolhimento e mudança estrutural. Suas atitudes mostram que você atua para quebrar os silêncios no ambiente escolar e social. Continue sendo um multiplicador!"; }

  salvarNoBancoDeDados(pontuacaoTotal, perfil, respostasUsuario, classificacaoCasos);

  document.getElementById('resultado-perfil').innerText = perfil;
  document.getElementById('resultado-texto').innerText = textoFeedback;
  
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-resultado').classList.add('active');
  rolarAoTopo(true);

  if(window.carteirinha) {
    window.carteirinha.definirPerfil(perfil);
    
    const recomendacoesSupabase = await buscarRecomendacoes(perfil);
    
    if (recomendacoesSupabase) {
      window.carteirinha.definirRecomendacoes(recomendacoesSupabase);
    } else {
      window.carteirinha.definirRecomendacoes([
        { tipo: 'Aviso', titulo: 'Sem recomendações', autor: 'Verifique o console (F12)', justificativa: 'Não foi possível carregar as recomendações do banco de dados. Rode o SQL no Supabase.' }
      ]);
    }
  }
}

function reiniciarQuiz() {
  document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-intro').classList.add('active');
  rolarAoTopo(true);
}

// =========================================================
// 9. SCRIPT DA CARTEIRINHA E DOWNLOAD
// =========================================================
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const wrapper = $('ct-wrapper'), card = $('ct-card');
  if (!wrapper || !card) return;

  const front = $('ct-front'), back = $('ct-back');
  let corAtual = '#c8932b';

  // ---------- virar cartão ----------
  function virar(forcar) {
    const virada = typeof forcar === 'boolean' ? forcar : !card.classList.contains('ct-virada');
    card.classList.toggle('ct-virada', virada);
    card.setAttribute('aria-pressed', String(virada));
    front.setAttribute('aria-hidden', String(virada));
    back.setAttribute('aria-hidden', String(!virada));
  }
  card.addEventListener('click', () => virar());

  // ---------- cor de destaque ----------
  function luminancia(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function textoSobre(hex) {
    const L = luminancia(hex);
    const comBranco = 1.05 / (L + 0.05);
    const comEscuro = (L + 0.05) / (luminancia('#1b140d') + 0.05);
    return comBranco > comEscuro ? '#ffffff' : '#1b140d';
  }
  function aplicarCor(hex) {
    corAtual = hex;
    wrapper.style.setProperty('--card-accent', hex);
    wrapper.style.setProperty('--card-on-accent', textoSobre(hex));
    wrapper.querySelectorAll('.ct-cor').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === hex)));
  }
  wrapper.querySelectorAll('.ct-cor').forEach(b => b.addEventListener('click', () => aplicarCor(b.dataset.color)));

  // ---------- nome ----------
  const inputNome = $('ct-input-nome');
  function atualizarNome() { $('ct-nome').textContent = inputNome.value.trim() || 'Participante'; }
  if(inputNome) inputNome.addEventListener('input', atualizarNome);

  // ---------- FOTO / AVATAR ----------
  const fotoEl = $('ct-foto');
  const inputFoto = $('ct-input-foto');
  const btnRemover = $('ct-remover-foto');
  const avatarBtns = wrapper.querySelectorAll('.ct-avatar-btn[data-avatar]');
  const textoFoto = fotoEl ? fotoEl.querySelector('.ct-foto-texto') : null;

  function definirAvatar(tipo) {
    fotoEl.style.removeProperty('background-image');
    fotoEl.style.removeProperty('background-size');
    fotoEl.style.removeProperty('background-position');
    fotoEl.dataset.avatar = tipo;
    fotoEl.classList.remove('ct-com-foto');
    if (textoFoto) textoFoto.style.display = 'none';
    avatarBtns.forEach(b => b.classList.toggle('ativo', b.dataset.avatar === tipo));
    if (btnRemover) btnRemover.hidden = true;
  }

  function definirFoto(dataUrl) {
    // inline + important vence o "background-image: none !important" do CSS
    fotoEl.style.setProperty('background-image', `url("${dataUrl}")`, 'important');
    fotoEl.style.setProperty('background-size', 'cover', 'important');
    fotoEl.style.setProperty('background-position', 'center', 'important');
    fotoEl.classList.add('ct-com-foto');
    if (textoFoto) textoFoto.style.display = 'none';
    avatarBtns.forEach(b => b.classList.remove('ativo'));
    if (btnRemover) btnRemover.hidden = false;
  }

  function lerArquivoComoDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);   // Base64 (data URL)
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }

  // Reduz fotos grandes (celular) para não pesar na memória nem na exportação
  function reduzirImagem(dataUrl, max = 600) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s);
        c.height = Math.round(img.height * s);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  avatarBtns.forEach(btn => btn.addEventListener('click', () => definirAvatar(btn.dataset.avatar)));
  if (btnRemover) btnRemover.addEventListener('click', () => definirAvatar('padrao'));

  if (inputFoto) {
    inputFoto.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { alert('Escolha um arquivo de imagem.'); return; }
      try {
        const dataUrl = await lerArquivoComoDataURL(file);
        definirFoto(await reduzirImagem(dataUrl));
      } catch (err) {
        console.error('Erro ao ler a foto:', err);
        alert('Não foi possível carregar a foto.');
      }
      inputFoto.value = ''; // permite escolher a mesma foto de novo
    });
  }

  // ---------- perfil / recomendações ----------
  function definirPerfil(titulo) {
    $('ct-perfil').textContent = titulo || 'Complete o quiz';
    $('ct-def').textContent = DEFINICOES[titulo] || '';
    $('ct-data').textContent = new Date().toLocaleDateString('pt-BR');
  }
  function definirRecomendacoes(lista) {
    const slots = $('ct-slots');
    slots.textContent = '';
    (Array.isArray(lista) ? lista : []).slice(0, 3).forEach((r, i) => {
      const slot = document.createElement('div'); slot.className = 'ct-slot';
      const esq = document.createElement('div');
      const tipo = document.createElement('span'); tipo.className = 'ct-slot-tipo'; tipo.textContent = r.tipo || '';
      const n = document.createElement('span'); n.className = 'ct-slot-n'; n.textContent = `Nº 0${i + 1}`;
      esq.append(tipo, n);
      const dir = document.createElement('div'); dir.className = 'ct-slot-texto';
      const t = document.createElement('div'); t.className = 'ct-slot-titulo'; t.textContent = r.titulo || '';
      const a = document.createElement('div'); a.className = 'ct-slot-autor'; a.textContent = r.autor || '';
      const j = document.createElement('div'); j.className = 'ct-slot-just'; j.textContent = r.justificativa || '';
      dir.append(t, a, j);
      slot.append(esq, dir);
      slots.appendChild(slot);
    });
  }

  function resetar() {
    if(inputNome) inputNome.value = '';
    atualizarNome();
    definirAvatar('padrao');
    aplicarCor('#c8932b');
    virar(false);
    definirPerfil(null);
    definirRecomendacoes([]);
  }

  // ---------- DOWNLOAD (frente em cima, verso embaixo) ----------
  const NOME_ARQUIVO = 'carteirinha-quebrando-silencios.png';
  let ultimaImagem = null;

  // html2canvas não entende color-mix(): calculamos a cor na mão
  function misturar(hexA, pA, hexB) {
    const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
    const ch = s => Math.round(((a >> s) & 255) * pA + ((b >> s) & 255) * (1 - pA));
    return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
  }

  // Monta um "palco" plano (sem 3D) com UMA face, mantendo as variáveis CSS e o container de cqw
  function montarPalco(faceOriginal) {
    const accent = corAtual;
    const palco = document.createElement('div');
    palco.className = 'ct-wrapper';               // traz as variáveis CSS (--ct-paper, --ct-noise...)
    palco.setAttribute('data-export', '1');
    palco.style.cssText = 'position:fixed;left:-10000px;top:0;width:576px;padding:28px;box-sizing:border-box;background:#14110e;gap:0;align-items:stretch;';
    palco.style.setProperty('--card-accent', accent);
    palco.style.setProperty('--card-on-accent', textoSobre(accent));
    palco.style.setProperty('--ct-accent-text', misturar(accent, 0.62, '#2b2118'));

    const cena = document.createElement('div');
    cena.className = 'ct-scene';                  // container-type: inline-size (necessário p/ cqw)
    cena.style.width = '520px';

    const persp = document.createElement('div');
    persp.className = 'ct-persp';
    persp.style.perspective = 'none';

    const clone = faceOriginal.cloneNode(true);   // mantém ids (o selo SVG depende deles)
    clone.removeAttribute('aria-hidden');
    clone.style.transform = 'none';
    clone.style.backfaceVisibility = 'visible';
    clone.style.webkitBackfaceVisibility = 'visible';

    // Transfere a foto (inclui o !important do estilo inline)
    const fotoOrig = faceOriginal.querySelector('.ct-foto');
    const fotoClone = clone.querySelector('.ct-foto');
    if (fotoOrig && fotoClone) {
      fotoClone.style.cssText = fotoOrig.style.cssText;
      fotoClone.className = fotoOrig.className;
      fotoClone.dataset.avatar = fotoOrig.dataset.avatar || 'padrao';
    }

    // Selo: html2canvas converte o SVG em imagem isolada, onde "currentColor" vira preto
    const selo = clone.querySelector('.ct-selo');
    if (selo) {
      selo.style.mixBlendMode = 'normal';
      const svg = selo.querySelector('svg');
      if (svg) {
        svg.setAttribute('width', '109');
        svg.setAttribute('height', '109');
        [svg, ...svg.querySelectorAll('*')].forEach(el => {
          ['fill', 'stroke'].forEach(attr => {
            if (el.getAttribute(attr) === 'currentColor') el.setAttribute(attr, accent);
          });
        });
      }
    }

    persp.appendChild(clone);
    cena.appendChild(persp);
    palco.appendChild(cena);
    document.body.appendChild(palco);
    return palco;
  }

  function capturar(palco) {
    return html2canvas(palco, {
      scale: 2,
      backgroundColor: '#14110e',
      useCORS: true,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      onclone: (doc) => {
        const p = doc.querySelector('[data-export]');
        if (p) { p.style.left = '0'; p.style.top = '0'; }
      }
    });
  }

  async function gerarImagemCartao() {
    if (typeof html2canvas === 'undefined') throw new Error('html2canvas não foi carregado');
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (_) {} }

    const palcos = [montarPalco(front), montarPalco(back)];
    try {
      await new Promise(r => setTimeout(r, 200));
      const cFrente = await capturar(palcos[0]);
      const cVerso = await capturar(palcos[1]);

      const W = Math.max(cFrente.width, cVerso.width);
      const topo = 150, rodape = 130;
      const final = document.createElement('canvas');
      final.width = W;
      final.height = topo + cFrente.height + cVerso.height + rodape;
      const ctx = final.getContext('2d');

      ctx.fillStyle = '#14110e';
      ctx.fillRect(0, 0, final.width, final.height);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.fillStyle = '#c8932b';
      ctx.font = '800 56px "Bricolage Grotesque", Inter, sans-serif';
      ctx.fillText('Meu Compromisso Antirracista', W / 2, topo / 2);

      ctx.drawImage(cFrente, (W - cFrente.width) / 2, topo);
      ctx.drawImage(cVerso, (W - cVerso.width) / 2, topo + cFrente.height);

      ctx.fillStyle = '#f2e9d8';
      ctx.font = '36px "Special Elite", "Courier New", monospace';
      ctx.fillText('@quebrandosilencios.ifpb', W / 2, topo + cFrente.height + cVerso.height + rodape / 2);

      return final.toDataURL('image/png');
    } finally {
      palcos.forEach(p => p.remove());
    }
  }

  function baixarDataURL(dataUrl) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = NOME_ARQUIVO;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  const modalComp = $('modal-compartilhar');
  const previewWrap = $('preview-compartilhar');
  const previewImg = $('img-compartilhar');
  const btnBaixar = $('btn-baixar-cartao');
  const btnCompartilhar = $('ct-compartilhar');
  const btnImprimir = $('ct-imprimir');
  const btnFecharComp = $('fechar-modal-compartilhar');

  async function abrirModalEGerar() {
    modalComp.classList.add('active');
    previewWrap.style.display = 'none';
    btnBaixar.disabled = true;
    btnBaixar.textContent = 'Gerando imagem...';
    try {
      ultimaImagem = await gerarImagemCartao();
      previewImg.src = ultimaImagem;
      previewWrap.style.display = 'block';
      btnBaixar.textContent = 'Baixar Imagem';
      btnBaixar.disabled = false;
    } catch (err) {
      console.error('Erro ao gerar imagem:', err);
      btnBaixar.textContent = 'Tentar novamente';
      btnBaixar.disabled = false;
      ultimaImagem = null;
    }
  }

  if (btnCompartilhar && modalComp) btnCompartilhar.addEventListener('click', abrirModalEGerar);

  if (btnBaixar) {
    btnBaixar.addEventListener('click', async () => {
      if (ultimaImagem) { baixarDataURL(ultimaImagem); return; }
      await abrirModalEGerar();
    });
  }

  if (btnImprimir) {
    btnImprimir.addEventListener('click', async () => {
      const textoOriginal = btnImprimir.textContent;
      btnImprimir.disabled = true;
      btnImprimir.textContent = 'Gerando...';
      try {
        ultimaImagem = await gerarImagemCartao();
        baixarDataURL(ultimaImagem);
      } catch (err) {
        console.error('Erro ao gerar imagem:', err);
        alert('Ocorreu um erro ao gerar a imagem.');
      } finally {
        btnImprimir.disabled = false;
        btnImprimir.textContent = textoOriginal;
      }
    });
  }

  if (btnFecharComp) btnFecharComp.addEventListener('click', () => modalComp.classList.remove('active'));

  // ---------- expor API pública ----------
  window.carteirinha = { definirPerfil, definirRecomendacoes, resetar, virar };
  resetar();
})();

// =========================================================
// 10. SALVAR RESPOSTAS NO SUPABASE
// =========================================================
async function salvarNoBancoDeDados(pontuacao, perfil, respostas, classificacoes) {
  if (!supabaseClient) {
    console.error('❌ Supabase não inicializado: respostas NÃO foram salvas.');
    return false;
  }

  const dadosParaSalvar = {
    pontuacao: Number(pontuacao) || 0,
    perfil: perfil,
    q1: respostas['1'] || null,
    q2: respostas['2'] || null,
    q3: respostas['3'] || null,
    q4: respostas['4'] || null,
    q5_aberta: respostas['5'] || 'Não respondida'
  };

  try {
    const { error } = await supabaseClient.from('respostas_quiz').insert(dadosParaSalvar);
    if (error) {
      console.error('❌ Erro ao salvar respostas:', error.code, error.message, error.details, error.hint);
      return false;
    }
    console.log('✅ Respostas salvas no Supabase!');
    return true;
  } catch (err) {
    console.error('❌ Falha inesperada ao salvar:', err);
    return false;
  }
}