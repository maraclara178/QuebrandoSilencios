// =========================================================
// CONFIGURAÇÃO DO BANCO DE DADOS (SUPABASE)
// =========================================================
const SUPABASE_URL = 'https://lbitnzlqswandimarczg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_sYqi0iyrLVRQ91WHoJ3H7Q_8G086stf';

let supabaseClient = null;
if (window.supabase) {
  const { createClient } = window.supabase;
  supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);
  console.log("✅ Cliente Supabase inicializado.");
} else {
  console.error("❌ Biblioteca do Supabase não encontrada. Verifique o <script> no HTML.");
}

// =========================================================
// 1. SLIDES (CARROSSEL)
// =========================================================
// ... (Mantenha o código do Carrossel da Home igual) ...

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
      ponto.addEventListener('click', () => { mostrar(index); reiniciar(); });
      indicadoresContainer.appendChild(ponto);
    });
  }

  function mostrar(i) {
    if (i < 0) i = itens.length - 1;
    if (i >= itens.length) i = 0;
    itens.forEach((item, idx) => item.classList.toggle('ativo', idx === i));
    if (indicadoresContainer) {
      const pontos = indicadoresContainer.querySelectorAll('.slide-ponto');
      pontos.forEach((ponto, idx) => ponto.classList.toggle('ativo', idx === i));
    }
    atual = i;
  }
  function proxima() { mostrar(atual + 1); }
  function reiniciar() {
    clearInterval(intervalo);
    if (itens.length > 1) intervalo = setInterval(proxima, 5000);
  }
  reiniciar();

  slide.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; clearInterval(intervalo); }, { passive: true });
  slide.addEventListener('touchmove', (e) => { endX = e.touches[0].clientX; }, { passive: true });
  slide.addEventListener('touchend', () => {
    if (startX - endX > 50) { proxima(); } 
    else if (endX - startX > 50) { mostrar(atual - 1); }
    startX = 0; endX = 0; reiniciar();
  });
});

// =========================================================
// 2. NAVEGAÇÃO DO DASHBOARD
// =========================================================
const navItems = document.querySelectorAll('[data-target]');
const pages = document.querySelectorAll('.dashboard-page');
const mainContainer = document.querySelector('.main-content');

navItems.forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(nav => nav.classList.remove('active'));
    if(item.classList.contains('nav-item') && !item.classList.contains('sidebar-logo')) item.classList.add('active');
    pages.forEach(page => page.classList.remove('active'));
    const targetId = item.getAttribute('data-target');
    const targetPage = document.getElementById(targetId);
    if (targetPage) targetPage.classList.add('active');
    if(mainContainer) mainContainer.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
});

// =========================================================
// 3. DADOS E GRÁFICOS
// =========================================================
// ... (Mantenha o código do Chart.js igual) ...
const graficosConfig = {
  '7,1%': { titulo: 'Taxa de Analfabetismo', fonte: 'IBGE - PNAD Contínua', link: 'https://www.ibge.gov.br/estatisticas/sociais/educacao/17270-pnad-continua.html', tipo: 'bar', labels: ['Brancos', 'Pretos/Pardos'], data: [3.2, 7.1], max: 10 },
  '14,1 p.p.': { titulo: 'Aprendizado Adequado (Português)', fonte: 'Saeb/Inep', link: 'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/saeb', tipo: 'bar', labels: ['Brancos', 'Pretos/Pardos'], data: [45.6, 31.5], max: 50 },
  '9,2 anos': { titulo: 'Média de Anos de Estudo', fonte: 'IBGE - PNAD Contínua', link: 'https://www.ibge.gov.br/estatisticas/sociais/educacao/17270-pnad-continua.html', tipo: 'bar', labels: ['Brancos', 'Pretos/Pardos'], data: [10.8, 9.2], max: 12 },
  '55%': { titulo: 'Perfil Racial dos Docentes', fonte: 'Censo Escolar/Inep', link: 'https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/censo-escolar', tipo: 'doughnut', labels: ['Brancos', 'Pretos/Pardos'], data: [55, 45] }
};

if (typeof Chart !== 'undefined') {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Chart.defaults.color = '#aa9f8c';
  Chart.defaults.font.family = 'Inter, sans-serif';
  Chart.defaults.plugins.tooltip.backgroundColor = '#c8932b';
  Chart.defaults.plugins.tooltip.titleColor = '#14110e';
  Chart.defaults.plugins.tooltip.bodyColor = '#14110e';
  Chart.defaults.plugins.tooltip.titleFont = { weight: 'bold' };
  Chart.defaults.animation = reduz ? false : { duration: 1000, easing: 'easeOutQuart' };
}

let currentChart = null;

function renderizarGraficoNoModal(config) {
  const ctx = document.getElementById('canvas-modal');
  if (currentChart) currentChart.destroy();
  const gradientCreme = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
  gradientCreme.addColorStop(0, '#f2e9d8'); gradientCreme.addColorStop(1, '#aa9f8c');
  const gradientOcre = ctx.getContext('2d').createLinearGradient(0, 0, 0, 300);
  gradientOcre.addColorStop(0, '#c8932b'); gradientOcre.addColorStop(1, '#7a541f');
  const opcoesBase = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#f2e9d8', font: { size: 14 } } },
      y: { grid: { color: 'rgba(242, 233, 216, 0.05)' }, beginAtZero: true, max: config.max || undefined, ticks: { color: '#aa9f8c' } }
    }
  };
  if (config.tipo === 'bar') {
    currentChart = new Chart(ctx, { type: 'bar', data: { labels: config.labels, datasets: [{ data: config.data, backgroundColor: [gradientCreme, gradientOcre], borderRadius: 6, maxBarThickness: 80 }] }, options: opcoesBase });
  } else if (config.tipo === 'doughnut') {
    currentChart = new Chart(ctx, { type: 'doughnut', data: { labels: config.labels, datasets: [{ data: config.data, backgroundColor: [gradientCreme, gradientOcre], borderWidth: 0, hoverOffset: 10 }] }, options: { ...opcoesBase, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { color: '#f2e9d8', padding: 20, usePointStyle: true } } } } });
  }
}

const lista = document.getElementById('lista-dados');
if (lista) {
  fetch('data/dados.json')
    .then(r => r.json())
    .then(json => {
      lista.innerHTML = '';
      json.dados.forEach(item => {
        const cartao = document.createElement('article');
        cartao.className = 'cartao-dado';
        cartao.addEventListener('click', () => {
          const config = graficosConfig[item.numero];
          if (config) {
            document.getElementById('titulo-grafico').innerText = config.titulo;
            document.getElementById('fonte-grafico').innerText = `Fonte: ${config.fonte}`;
            renderizarGraficoNoModal(config);
            document.getElementById('modal-grafico').classList.add('active');
          }
        });
        const config = graficosConfig[item.numero];
        const linkFonte = config ? config.link : '#';
        const textoFonte = config ? config.fonte : item.fonte;
        cartao.innerHTML = `<p class="dado-numero">${item.numero}</p><p class="dado-descricao">${item.descricao}</p><p class="dado-fonte"><a href="${linkFonte}" target="_blank" onclick="event.stopPropagation()">${textoFonte}</a><span>${item.ano}</span></p>`;
        lista.appendChild(cartao);
      });
    })
    .catch(e => { lista.innerHTML = '<p class="dados-aviso">Erro ao carregar os dados.</p>'; });
}

const modalGrafico = document.getElementById('modal-grafico');
document.getElementById('fechar-modal').addEventListener('click', () => modalGrafico.classList.remove('active'));
modalGrafico.addEventListener('click', (e) => { if (e.target === modalGrafico) modalGrafico.classList.remove('active'); });

// =========================================================
// 4. LÓGICA DA ESTANTE DE LIVROS
// =========================================================
const livrosData = [
  { titulo: "A Cor de Coraline", autora: "Alexandre Rampazo", editora: "Rocco Pequenos Leitores", ano: "2017", capa: "assets/capas/cor-de-coraline.jpg", resenhaTexto: "Coraline ouve do amigo Pedrinho o pedido “me empresta o lápis cor de pele?” e fica intrigada: qual é, afinal, a cor da pele? Ao revisitar sua caixa de lápis, ela descobre que cada tom é bonito e que é a diversidade que dá beleza ao mundo. Vencedor do Selo Seleção Cátedra 10 Unesco e finalista do Prêmio Jabuti 2018, o livro de Alexandre Rampazo propõe uma conversa sensível sobre identidade, diversidade e pertencimento desde a primeira infância. A obra convida a criança a refletir sobre a representatividade e a pluralidade de tons que formam a pele humana.", linkAmazon: "https://www.amazon.com.br/cor-Coraline-Alexandre-Rampazo/dp/6589642028/" },
  { titulo: "O Pequeno Príncipe Preto", autora: "Rodrigo França", editora: "Nova Fronteira", ano: "2020", capa: "assets/capas/pequeno-principe-preto.jpg", resenhaTexto: "Em um minúsculo planeta, o Pequeno Príncipe Preto vive ao lado de sua única companheira, uma árvore Baobá. Quando as ventanias chegam, ele viaja por outros planetas espalhando amor e empatia. Adaptação de uma peça infantil de Rodrigo França, o livro celebra a importância de valorizar quem somos e de onde viemos, mostrando a força dos laços de afeto e da coletividade. O livro traz uma narrativa ancestral africana e resgata a autoestima e o orgulho da identidade negra na infância.", linkAmazon: "https://www.amazon.com.br/pequeno-pr%C3%ADncipe-preto-Rodrigo-Fran%C3%A7a-ebook/dp/B084CX1YYD/" },
  { titulo: "Da Minha Janela", autora: "Otávio Júnior", editora: "Companhia das Letrinhas", ano: "2019", capa: "assets/capas/da-minha-janela.jpg", resenhaTexto: "Sentado à janela de uma casa em uma favela do Rio de Janeiro, o narrador observa o mundo: pessoas, cores, gestos, bichos. Cada cena vira uma pequena descoberta sobre a vida que acontece ao redor. Com texto sensível de Otávio Júnior e ilustrações vibrantes de Vanina Starkoff, o livro convida o leitor a olhar com atenção para as vidas que muitas vezes passam despercebidas. Vencedor do Prêmio Jabuti 2020 na categoria Infantil, a obra apresenta a periferia de forma poética, fugindo de estereótipos e valorizando o cotidiano e a cultura das comunidades.", linkAmazon: "https://www.amazon.com.br/dp/8574068748" },
  { titulo: "Amor de Cabelo", autora: "Matthew A. Cherry", editora: "Galerinha Record", ano: "2020", capa: "assets/capas/amor-de-cabelo.jpg", resenhaTexto: "A obra Amor de Cabelo, de Matthew A. Cherry, é ideal para trabalhar a educação antirracista infantil por apresentar, de maneira recreativa e acessível, a construção da autoestima e a valorização da identidade negra. Nessa perspectiva, pode estimular crianças negras a reconhecerem seus cabelos, traços e características como elementos de sua identidade e cultura. A relação afetiva com o cabelo possibilita discussões sobre autoaceitação, representatividade e padrões estéticos que historicamente desvalorizam características negras.", linkAmazon: "https://www.amazon.com.br/dp/8501119768" },
  { titulo: "Flávia e o Bolo de Chocolate", autora: "Míriam Leitão", editora: "Rocco Pequenos Leitores", ano: "2015", capa: "assets/capas/flavia-e-o-bolo-de-chocolate.jpg", resenhaTexto: "Flávia e o Bolo de Chocolate, de Míriam Leitão, pode ser uma ferramenta importante para a educação antirracista na infância por tratar, de forma sensível e próxima do universo infantil, da descoberta e da aceitação da própria identidade. A história permite conversar sobre as características físicas de Flávia e sobre o reconhecimento de sua identidade negra, abrindo espaço para que as crianças percebam que diferentes aparências e origens fazem parte da diversidade humana.", linkAmazon: "https://www.amazon.com.br/dp/8562500755" },
  { titulo: "Ave Alegria", autora: "Sylvia Orthof", editora: "Gaia Editora", ano: "2014", capa: "assets/capas/ave-alegria.jpg", resenhaTexto: "Recomendamos o livro Ave Alegria, de Sylvia Orthof, para ser utilizado como recurso para a educação antirracista infantil por apresentar, de maneira lúdica e acessível às crianças, valores relacionados à justiça, à igualdade e à diversidade cultural. A partir desses princípios, a obra pode ser trabalhada sob uma ótica antirracista, estimulando crianças a reconhecer diferentes culturas e identidades negras não valorizadas. Sua valorização daquilo que é 'bom, justo e belo' possibilita ao educador criar discussões que relacionem literatura, diversidade e respeito às diferenças.", linkAmazon: "https://www.amazon.com.br/dp/8575554387" }
];

const livrosGrid = document.getElementById('livros-grid');
if (livrosGrid) {
  livrosData.forEach((livro, index) => {
    const card = document.createElement('div');
    card.className = 'livro-card';
    card.innerHTML = `<img src="${livro.capa}" alt="Capa de ${livro.titulo}"><h4>${livro.titulo}</h4><p>${livro.autora}</p>`;
    card.addEventListener('click', () => abrirModalLivro(index));
    livrosGrid.appendChild(card);
  });
}

const modalLivro = document.getElementById('modal-livro');
function abrirModalLivro(index) {
  const livro = livrosData[index];
  document.getElementById('modal-livro-capa').src = livro.capa;
  document.getElementById('modal-livro-titulo').innerText = livro.titulo;
  document.getElementById('modal-livro-autor').innerText = livro.autora;
  document.getElementById('modal-livro-editora').innerText = livro.editora;
  document.getElementById('modal-livro-ano').innerText = livro.ano;
  document.getElementById('modal-livro-resenha-texto').innerText = livro.resenhaTexto;
  document.getElementById('modal-livro-amazon').href = livro.linkAmazon;
  modalLivro.classList.add('active');
}
document.getElementById('fechar-modal-livro').addEventListener('click', () => modalLivro.classList.remove('active'));

// =========================================================
// 5. LÓGICA DO CINEBLUES
// =========================================================
const filmesData = [
  { id: 0, titulo: "Histórias Cruzadas", ano: "2011", direcao: "Tate Taylor", genero: "Drama", classificacao: "12 anos", poster: "assets/filmes/historias-cruzadas.jpg", imagemFundo: "assets/filmes/historias-cruzadas-ho.jpg", sinopse: "Uma jovem escritora decide entrevistar as mulheres negras que passaram a vida cuidando de famílias brancas nos anos 60. O que começa como um projeto de escrita se transforma em um ato de coragem e amizade.", temas: "Racismo estrutural, segregação, o papel da mulher negra na sociedade e a importância da escuta.", exibido: true, infantil: false },
  { id: 1, titulo: "Corra!", ano: "2017", direcao: "Jordan Peele", genero: "Suspense / Terror", classificacao: "16 anos", poster: "assets/filmes/corra.jpg", imagemFundo: "assets/filmes/corra-ho.jpg", sinopse: "Chris, um jovem negro, vai passar o fim de semana na casa dos pais de sua namorada branca. O que parecia ser uma recepção calorosa logo se revela um pesadelo perturbador sobre apropriação cultural e racismo velado.", temas: "Apropriação cultural, racismo velado, hipocrisia da sociedade liberal e o horror do racismo cotidiano.", exibido: true, infantil: false },
  { id: 2, titulo: "A Princesa e o Sapo", ano: "2009", direcao: "Ron Clements, John Musker", genero: "Animação / Infantil", classificacao: "Livre", poster: "assets/filmes/princesa-e-o-sapo.jpg", imagemFundo: "assets/filmes/princesa-e-o-sapo-ho.jpg", sinopse: "Tiana é uma jovem negra de Nova Orleans que trabalha duro para realizar seu sonho de abrir um restaurante. Ao beijar um príncipe transformado em sapo, ela embarca em uma aventura que mudará sua vida.", temas: "Representatividade negra, empoderamento feminino, cultura de Nova Orleans, valorização do trabalho.", exibido: false, infantil: true },
  { id: 3, titulo: "Kiriku e a Feiticeira", ano: "1998", direcao: "Michel Ocelot", genero: "Animação / Infantil", classificacao: "Livre", poster: "assets/filmes/kiriku.jpg", imagemFundo: "assets/filmes/kiriku-ho.jpg", sinopse: "Na África Ocidental, um bebê nasce falando e andando. Kiriku, um menino minúsculo e muito veloz, decide enfrentar a temida feiticeira Karabá para salvar sua aldeia.", temas: "Mitologia africana, ancestralidade, coragem, resistência e a força da comunidade.", exibido: false, infantil: true },
  { id: 4, titulo: "Cada um na sua casa", ano: "2020", direcao: "Kris Pearn, Cory Evans", genero: "Animação / Infantil", classificacao: "Livre", poster: "assets/filmes/cada-um-na-sua-casa.jpg", imagemFundo: "assets/filmes/cada-um-na-sua-casa-ho.jpg", sinopse: "Cansados da negligência dos pais, os irmãos Willoughby criam um plano para se livrar deles. Durante a jornada, eles encontram uma nova família e aprendem sobre empatia e afeto.", temas: "Diversidade familiar, empatia, quebra de ciclos tóxicos e a importância do afeto.", exibido: false, infantil: true }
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
    card.addEventListener('click', () => { atualizarHero(filme); if(mainContainer) mainContainer.scrollTo({ top: 0, behavior: 'smooth' }); });
    if (filme.infantil) cineGridInfantil.appendChild(card);
    else cineGridExibidos.appendChild(card);
  });
  atualizarHero(filmesData.find(f => f.exibido));
}

const originalAtualizarHero = atualizarHero;
window.atualizarHero = function(filme) {
  const fundoAnterior = cineHero.style.backgroundImage;
  originalAtualizarHero(filme);
  if(mainContainer) mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const fantasma = document.createElement('div');
  fantasma.className = 'cine-hero-ghost';
  fantasma.style.backgroundImage = fundoAnterior;
  cineHero.prepend(fantasma);
  requestAnimationFrame(() => fantasma.classList.add('some'));
  setTimeout(() => fantasma.remove(), 800);
  const conteudo = cineHero.querySelector('.cine-hero-content');
  conteudo.classList.remove('troca'); void conteudo.offsetWidth; conteudo.classList.add('troca');
};

document.querySelectorAll('.filme-card-netflix').forEach((card, index) => {
  const novoCard = card.cloneNode(true);
  card.parentNode.replaceChild(novoCard, card);
  novoCard.addEventListener('click', () => { const filme = filmesData[index]; window.atualizarHero(filme); });
});

document.getElementById('btn-hero-detalhes').addEventListener('click', () => abrirModalFilme(filmeAtualId));
const modalFilme = document.getElementById('modal-filme');
const btnFecharFilme = document.getElementById('fechar-modal-filme');

function abrirModalFilme(index) {
  const filme = filmesData.find(f => f.id === index);
  if(!filme) return;
  document.getElementById('modal-filme-poster').src = filme.poster;
  document.getElementById('modal-filme-titulo').innerText = filme.titulo;
  document.getElementById('modal-filme-ano').innerText = filme.ano;
  document.getElementById('modal-filme-direcao').innerText = filme.direcao;
  document.getElementById('modal-filme-classificacao').innerText = filme.classificacao;
  document.getElementById('modal-filme-sinopse').innerText = filme.sinopse;
  document.getElementById('modal-filme-temas').innerText = filme.temas;
  document.getElementById('modal-filme-selo').style.display = filme.exibido ? 'block' : 'none';
  modalFilme.classList.add('active');
}
if (btnFecharFilme) btnFecharFilme.addEventListener('click', () => modalFilme.classList.remove('active'));
if (modalFilme) modalFilme.addEventListener('click', (e) => { if (e.target === modalFilme) modalFilme.classList.remove('active'); });

// =========================================================
// 6. LÓGICA DO QUIZ (PERGUNTAS)
// =========================================================
const perguntasQuiz = [
  { id: 1, texto: "Imagine que seu filho, de 3 anos, participa de uma atividade recreativa na escola. Você percebe que ele foi escolhido para usar uma máscara de macaco enquanto os colegas cantavam uma música associando-o ao animal. A escola diz que é brincadeira, mas ele ficou constrangido. O que você faria?", opcoes: [{ letra: "A", texto: "Conversaria primeiro com meu filho e aguardaria a oportunidade de entender melhor como a atividade foi organizada antes de procurar a escola.", pontos: 0 },{ letra: "B", texto: "Procuraria a professora e questionaria diretamente sua escolha, deixando claro que determinadas brincadeiras podem ultrapassar limites.", pontos: 1 },{ letra: "C", texto: "Solicitaria uma conversa com a coordenação para compreender como esse tipo de atividade é planejado e quais critérios são utilizados.", pontos: 2 },{ letra: "D", texto: "Conversaria com meu filho e levaria a preocupação à coordenação, propondo que a escola reveja a atividade e discuta com os profissionais como representações afetam crianças negras.", pontos: 3 }] },
  { id: 2, texto: "Imagine que é seu primeiro dia em um novo emprego. Durante o expediente, uma colega faz um comentário sobre sua presença, dizendo que você está 'escurecendo a loja'. Algumas pessoas escutam, mas ninguém se manifesta. Como você lidaria?", opcoes: [{ letra: "A", texto: "Continuaria minhas atividades normalmente, observando como a colega se comporta antes de decidir se vale a pena conversar.", pontos: 0 },{ letra: "B", texto: "Aproveitaria o momento para perguntar à colega o que ela quis dizer com aquela expressão, deixando que explique diante das pessoas presentes.", pontos: 1 },{ letra: "C", texto: "Procuraria conversar com a colega em outro momento, explicando como interpretei sua fala e tentando compreender se ela percebeu o significado.", pontos: 2 },{ letra: "D", texto: "Abordaria o comentário naquele momento, explicando por que a expressão é problemática, e procuraria entender como a empresa lida com situações desse tipo.", pontos: 3 }] },
  { id: 3, texto: "Você está em um shopping com dois amigos negros. Uma segurança se aproxima de você e pergunta se eles estão incomodando ou pedindo dinheiro. Seus amigos ficam constrangidos. Como você reagiria?", opcoes: [{ letra: "A", texto: "Responderia à segurança que estamos juntos e continuaria o passeio, deixando para conversar com meus amigos sobre o ocorrido em outro momento.", pontos: 0 },{ letra: "B", texto: "Perguntaria à segurança por que ela direcionou aquela pergunta especificamente a mim, já que meus amigos não apresentavam comportamento diferente dos demais.", pontos: 1 },{ letra: "C", texto: "Conversaria com meus amigos sobre o episódio e procuraria saber se eles já passaram por situações semelhantes naquele estabelecimento antes de decidir como proceder.", pontos: 2 },{ letra: "D", texto: "Questionaria a abordagem, explicaria que meus amigos estavam sendo tratados de forma diferente e procuraria a administração para relatar o episódio.", pontos: 3 }] },
  { id: 4, texto: "Você trabalha como vendedor ambulante e depende disso para viver. Durante o trabalho, policiais abordam você. Você percebe que outros vendedores, em situações semelhantes, não estão recebendo a mesma atenção. O que faria?", opcoes: [{ letra: "A", texto: "Atenderia às solicitações dos policiais e continuaria trabalhando, procurando não comprometer minha atividade por uma situação cuja motivação ainda não conheço.", pontos: 0 },{ letra: "B", texto: "Perguntaria aos policiais por que outros vendedores não estão recebendo o mesmo tratamento e exigiria uma explicação sobre os critérios utilizados.", pontos: 1 },{ letra: "C", texto: "Conversaria com outros trabalhadores da região para comparar experiências e entender se aquela diferença de tratamento também acontece com outras pessoas.", pontos: 2 },{ letra: "D", texto: "Procuraria compreender os critérios, buscaria informações sobre meus direitos e, caso identificasse discriminação, registraria o ocorrido e procuraria os órgãos responsáveis.", pontos: 3 }] },
  { id: 5, texto: "Para finalizar: Descreva uma atitude ou projeto antirracista que você pode implementar no seu ambiente escolar (sala de aula, biblioteca, pátio) ou no seu trabalho.", opcoes: [] }
];

let perguntaAtual = 0;
let pontuacaoTotal = 0;
let respostasUsuario = {};
let classificacaoCasos = {};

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
        pontuacaoTotal += o.pontos; respostasUsuario[p.id] = o.texto;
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
// 7. DRAG AND DROP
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
  const pool = document.getElementById('casos-pool'); pool.innerHTML = ''; classificacaoCasos = {};
  casos.forEach(c => {
    const card = document.createElement('div');
    card.className = 'caso-card'; card.draggable = true; card.id = c.id; card.innerText = c.titulo;
    card.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', c.id); card.classList.add('dragging'); });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    card.addEventListener('click', () => {
      const zoneReal = document.getElementById('zona-real').querySelector('.drop-area');
      const zoneFict = document.getElementById('zona-ficticio').querySelector('.drop-area');
      if (card.parentElement.classList.contains('drop-area')) { pool.appendChild(card); delete classificacaoCasos[c.id]; } 
      else {
         if (!card.dataset.estado || card.dataset.estado === 'ficticio') { zoneReal.appendChild(card); card.dataset.estado = 'real'; classificacaoCasos[c.id] = 'real'; } 
         else { zoneFict.appendChild(card); card.dataset.estado = 'ficticio'; classificacaoCasos[c.id] = 'ficticio'; }
      }
    });
    pool.appendChild(card);
  });
  document.querySelectorAll('.drop-zone').forEach(zone => {
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag-over'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('drag-over');
      const id = e.dataTransfer.getData('text/plain'); const card = document.getElementById(id);
      if (card) { zone.querySelector('.drop-area').appendChild(card); card.dataset.estado = zone.dataset.tipo; classificacaoCasos[id] = zone.dataset.tipo; }
    });
  });
}

function mostrarRevelacao() {
  if (Object.keys(classificacaoCasos).length < 5) { alert("Por favor, classifique todos os 5 casos antes de continuar."); return; }
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-revelacao').classList.add('active');
}

function mostrarNoticias() {
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-noticias').classList.add('active');
  if(mainContainer) mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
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
  
  if (!supabaseClient) {
    console.error("❌ Erro: Cliente Supabase não inicializado.");
    return null;
  }

  console.log(`🔍 Buscando recomendações no Supabase para o perfil: ${perfilChave}...`);

  const { data, error } = await supabaseClient
    .from('recomendacoes')
    .select('*')
    .eq('perfil', perfilChave)
    .eq('ativo', true);

  if (error) {
    console.error("❌ Erro na consulta ao Supabase:", error);
    // Dica: Verifique se as políticas de RLS estão corretas no painel do Supabase.
    return null;
  }

  if (!data || data.length === 0) {
    console.warn("⚠️ Nenhuma recomendação encontrada para este perfil. O banco está populado?");
    return null;
  }

  console.log(`✅ ${data.length} recomendações encontradas. Sorteando 3...`);
  
  const sorteadas = shuffleArray([...data]).slice(0, 3);
  
  return sorteadas.map(item => ({
    tipo: item.tipo.charAt(0).toUpperCase() + item.tipo.slice(1).toLowerCase(),
    titulo: item.titulo,
    autor: item.autor,
    justificativa: item.justificativa
  }));
}

async function mostrarDiagnostico() {
  let perfil = ""; let textoFeedback = "";

  if (pontuacaoTotal <= 4) { perfil = "Omissão / Passividade"; textoFeedback = "Você tende a não intervir diante de situações de racismo, possivelmente por medo do conflito ou por não saber como agir. Segundo Silvio Almeida, a omissão fortalece o racismo estrutural. O próximo passo é buscar letramento e entender que o silêncio também é uma escolha."; } 
  else if (pontuacaoTotal <= 8) { perfil = "Reação Reativa"; textoFeedback = "Você não se cala, o que é importante! Porém, suas reações podem ser impulsivas e gerar mais conflito. Como aponta Eliane Cavalleiro, a prática antirracista exige acolhimento e reflexão. Tente focar na educação antes de gritar ou acusar."; } 
  else if (pontuacaoTotal <= 12) { perfil = "Reflexão Crítica"; textoFeedback = "Você percebe o racismo e tenta agir, mas muitas vezes de forma indireta. Nilma Lino Gomes destaca a importância de sair do campo da reflexão para a ação coletiva. Tente se posicionar mais na hora dos fatos e mobilizar a escola e o trabalho."; } 
  else { perfil = "Ação Antirracista Consciente"; textoFeedback = "Parabéns! Você compreende que a educação antirracista exige intervenção ativa, acolhimento e mudança estrutural. Suas atitudes mostram que você atua para quebrar os silêncios no ambiente escolar e social. Continue sendo um multiplicador!"; }

  salvarNoBancoDeDados(pontuacaoTotal, perfil, respostasUsuario, classificacaoCasos);

  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-resultado').classList.add('active');
  if(mainContainer) mainContainer.scrollTo({ top: 0, behavior: 'smooth' });

  if(window.carteirinha) {
    window.carteirinha.definirPerfil(perfil);
    
    // Tenta buscar no banco, se falhar, usa fallback para não quebrar
    const recomendacoesSupabase = await buscarRecomendacoes(perfil);
    
    if (recomendacoesSupabase) {
      window.carteirinha.definirRecomendacoes(recomendacoesSupabase);
    } else {
      window.carteirinha.definirRecomendacoes([
        { tipo: 'Aviso', titulo: 'Sem recomendações', autor: 'Verifique o console', justificativa: 'Não foi possível carregar as recomendações do banco de dados.' }
      ]);
    }
  }
}

function reiniciarQuiz() {
  document.querySelectorAll('.quiz-screen').forEach(tela => tela.classList.remove('active'));
  document.getElementById('quiz-intro').classList.add('active');
  if(mainContainer) mainContainer.scrollTo({ top: 0, behavior: 'smooth' });
}

// =========================================================
// 9. SCRIPT DA CARTEIRINHA E IMPRESSÃO (POST)
// =========================================================
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const wrapper = $('ct-wrapper'), card = $('ct-card'), persp = $('ct-persp');
  if (!wrapper || !card) return;

  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const front = $('ct-front'), back = $('ct-back');

  function virar(forcar) {
    const virada = typeof forcar === 'boolean' ? forcar : !card.classList.contains('ct-virada');
    card.classList.toggle('ct-virada', virada);
    card.setAttribute('aria-pressed', String(virada));
    front.setAttribute('aria-hidden', String(virada));
    back.setAttribute('aria-hidden', String(!virada));
  }
  card.addEventListener('click', () => virar());
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); virar(); }
  });

  if (!reduz) {
    persp.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = persp.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty('--ct-ry', `${(x * 10).toFixed(2)}deg`);
      card.style.setProperty('--ct-rx', `${(-y * 8).toFixed(2)}deg`);
    });
    persp.addEventListener('pointerleave', () => {
      card.style.setProperty('--ct-rx', '0deg');
      card.style.setProperty('--ct-ry', '0deg');
    });
  }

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
  let corAtual = '#c8932b';
  function aplicarCor(hex) {
    corAtual = hex;
    wrapper.style.setProperty('--card-accent', hex);
    wrapper.style.setProperty('--card-on-accent', textoSobre(hex));
    wrapper.querySelectorAll('.ct-cor').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.color === hex)));
  }
  wrapper.querySelectorAll('.ct-cor').forEach(b => b.addEventListener('click', () => aplicarCor(b.dataset.color)));

  const inputNome = $('ct-input-nome');
  function atualizarNome() { $('ct-nome').textContent = inputNome.value.trim() || 'Participante'; }
  inputNome.addEventListener('input', atualizarNome);

  const foto = $('ct-foto'), inputFoto = $('ct-input-foto'), btnRemover = $('ct-remover-foto');
  const btnUpload = wrapper.querySelector('.ct-btn-upload');
  function definirFoto(dataUrl) {
    foto.style.backgroundImage = dataUrl ? `url("${dataUrl}")` : '';
    foto.classList.toggle('ct-com-foto', !!dataUrl);
    btnRemover.hidden = !dataUrl;
    btnUpload.textContent = dataUrl ? 'Trocar imagem' : 'Escolher imagem';
  }
  inputFoto.addEventListener('change', async () => {
    const file = inputFoto.files[0];
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = url; });
      const esc = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * esc); c.height = Math.round(img.naturalHeight * esc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      definirFoto(c.toDataURL('image/jpeg', 0.9));
    } catch (e) {
      console.error('[Carteirinha] Não foi possível ler a imagem:', e);
      alert('Não foi possível abrir essa imagem. Tente uma foto em JPG ou PNG.');
    } finally { URL.revokeObjectURL(url); }
  });
  btnRemover.addEventListener('click', () => { definirFoto(null); inputFoto.value = ''; });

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
    inputNome.value = ''; inputFoto.value = '';
    atualizarNome(); definirFoto(null);
    aplicarCor('#c8932b'); virar(false);
    definirPerfil(null); definirRecomendacoes([]);
  }

  // NOVA FUNÇÃO DE IMPRESSÃO (ESTILO POST)
  function montarImpressao() {
    limparImpressao();
    const area = document.createElement('div');
    area.id = 'ct-print';
    area.style.setProperty('--card-accent', corAtual);
    area.style.setProperty('--card-on-accent', textoSobre(corAtual));
    
    // Cabeçalho do post
    const header = document.createElement('div');
    header.className = 'print-header';
    header.innerHTML = `<h1>Meu Compromisso Antirracista</h1><p>Laboratório de Letramento Racial · IFPB Pedram de Fogo</p>`;
    
    // Corpo do post (Carteirinha Frente e Verso)
    const body = document.createElement('div');
    body.className = 'print-body';
    
    [['ct-front', 'Frente'], ['ct-back', 'Verso']].forEach(([id, legenda]) => {
      const item = document.createElement('div'); item.className = 'ct-print-item';
      const caixa = document.createElement('div'); caixa.className = 'ct-print-box ct-wrapper'; // Adicionado ct-wrapper para variáveis de CSS
      caixa.style.setProperty('--card-accent', corAtual);
      caixa.style.setProperty('--card-on-accent', textoSobre(corAtual));
      
      const clone = $(id).cloneNode(true);
      clone.removeAttribute('id'); clone.removeAttribute('aria-hidden');
      clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
      caixa.appendChild(clone);
      const leg = document.createElement('div'); leg.className = 'ct-print-legenda'; leg.textContent = legenda;
      item.append(caixa, leg); body.appendChild(item);
    });
    
    // Rodapé do post com @
    const footer = document.createElement('div');
    footer.className = 'print-footer';
    footer.innerHTML = `
      <span class="handle">@quebrandosilencios.ifpb</span>
      <span class="hashtags">#QuebrandoSilencios #LetramentoRacial #EducaçãoAntirracista</span>
    `;

    area.appendChild(header);
    area.appendChild(body);
    area.appendChild(footer);
    
    document.body.appendChild(area);
    document.documentElement.classList.add('ct-imprimindo');
  }

  function limparImpressao() {
    const antiga = $('ct-print'); if (antiga) antiga.remove();
    document.documentElement.classList.remove('ct-imprimindo');
  }

  window.addEventListener('beforeprint', () => { if (wrapper.offsetParent !== null) montarImpressao(); });
  window.addEventListener('afterprint', limparImpressao);
  $('ct-imprimir').addEventListener('click', () => window.print());

  window.carteirinha = { definirPerfil, definirRecomendacoes, resetar, virar };
  resetar();
})();

// =========================================================
// 10. INTEGRAÇÃO SUPABASE (SALVAR RESPOSTAS DO QUIZ)
// =========================================================
async function salvarNoBancoDeDados(pontuacao, perfil, respostas, classificacoes) {
  if (!supabaseClient) return;

  const dadosParaSalvar = {
    pontuacao: pontuacao, perfil: perfil,
    q1: respostas['1'] || 'Não respondida', q2: respostas['2'] || 'Não respondida',
    q3: respostas['3'] || 'Não respondida', q4: respostas['4'] || 'Não respondida',
    q5_aberta: respostas['5'] || 'Não respondida',
    caso1: classificacoes['caso1'] || null, caso2: classificacoes['caso2'] || null,
    caso3: classificacoes['caso3'] || null, caso4: classificacoes['caso4'] || null,
    caso5: classificacoes['caso5'] || null
  };

  const { error } = await supabaseClient.from('respostas_quiz').insert([dadosParaSalvar]);
  if (error) console.error("❌ Erro ao salvar respostas:", error.message);
  else console.log("✅ Respostas do quiz salvas no Supabase!");
}