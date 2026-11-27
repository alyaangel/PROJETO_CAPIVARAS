// 1. Inicializar Mapa (centrado em Joinville/SC)
const map = L.map('map').setView([-26.3045, -48.8487], 13);

// Camada base do OpenStreetMap
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// Converte a string de coordenadas ("-26.275496, -48.823715") em [lat, lng]
function parseCoords(coordString) {
  const cleanString = coordString.trim().replace(/\.+$/, '');
  const [lat, lng] = cleanString.split(',').map(num => parseFloat(num.trim()));
  return [lat, lng];
}

// 2. Dados de Unidades de Saúde
const healthUnits = [
  {
    id: 1,
    name: "UBS Central - Capivara Saudável",
    type: "Unidade Básica de Saúde",
    coords: "-26.3015, -48.8450",
    streetInfo: "Rua asfaltada, calçadas com piso tátil e rampa de acesso na entrada.",
    floodRisk: "Risco baixo de alagamento nas imediações.",
    ratings: {
      easyAccessPct: 82,
      publicTransportPct: 75,
      totalReviews: 128
    }
  },
  {
    id: 2,
    name: "Centro de Especialidades Médicas",
    type: "Unidade Especializada",
    coords: "-26.290073, -48.772079",
    streetInfo: "Via de paralelepípedo com aclive moderado. Estacionamento preferencial próximo.",
    floodRisk: "Região com tendência a acúmulo de poças d'água durante maré alta.",
    ratings: {
      easyAccessPct: 58,
      publicTransportPct: 40,
      totalReviews: 94
    }
  }
];

// 3. Base de Dados de Calamidades por Bairro
const calamityRecords = [
  { bairro: "Centro", coords: "-26.3017,-48.8463", radius: 450, tipo: "Enchente", indice: "grave", ano: "2024" },
  { bairro: "Bucarein", coords: "-26.3149 , -48.8393", radius: 380, tipo: "Enchente", indice: "medio", ano: "2024" },
  { bairro: "América", coords: "-26.3045,-48.8487", radius: 350, tipo: "Enchente", indice: "baixo", ano: "2024" },
  { bairro: "Atiradores", coords: "-26.3101,-48.8646", radius: 400, tipo: "Tempestades Intensas", indice: "grave", ano: "2023" },
  { bairro: "Anita Garibaldi", coords: "-26.3179, -48.8559", radius: 320, tipo: "Tempestades Intensas", indice: "medio", ano: "2023" },
  { bairro: "Vila Nova", coords: "-26.2826083,-48.8988168", radius: 500, tipo: "Deslizamento", indice: "grave", ano: "2022" },
  { bairro: "Glória", coords: "-26.3045,-48.8487", radius: 350, tipo: "Deslizamento", indice: "baixo", ano: "2022" },
  { bairro: "Boa Vista", coords: "-26.3045,-48.8487", radius: 480, tipo: "Epidemia", indice: "medio", ano: "2024" },
  { bairro: "Iririú", coords: "-26.2802700,-48.8370606", radius: 520, tipo: "Pandemia", indice: "grave", ano: "2020" },
  { bairro: "Pirabeiraba", coords: "-26.1682444,-48.8998705", radius: 600, tipo: "Seca Severa", indice: "medio", ano: "2023" }
];

// Mapeamento de cores por índice
const indexColors = {
  baixo: "#1e90ff",
  medio: "#ffd700",
  grave: "#dc143c"
};

// Camada das manchas (COMEÇA OCULTA / FORA DO MAPA e SEM controle de camada)
const calamityLayer = L.layerGroup();

// Função que desenha uma lista de registros no mapa
function renderCalamityCircles(records) {
  calamityLayer.clearLayers();

  if (!map.hasLayer(calamityLayer)) {
    calamityLayer.addTo(map);
  }

  records.forEach(item => {
    const [lat, lng] = parseCoords(item.coords);
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;

    const color = indexColors[item.indice] || "#1e90ff";
    L.circle([lat, lng], {
      color: color,
      fillColor: color,
      fillOpacity: 0.45,
      weight: 2,
      radius: item.radius,
      interactive: false
    }).addTo(calamityLayer);
  });
}

const openReportBtn = document.getElementById('open-report-btn');
const closeReportBtn = document.getElementById('close-report-btn');
const reportPanel = document.getElementById('report-panel');
const reportForm = document.getElementById('report-form');
const reportOutput = document.getElementById('report-output');

// 1. Ao clicar em open-report-btn, apenas abre o painel de filtros
if (openReportBtn && reportPanel) {
  openReportBtn.addEventListener('click', () => {
    reportPanel.classList.remove('hidden');
  });
}

// Botão de fechar o painel de relatório
if (closeReportBtn && reportPanel) {
  closeReportBtn.addEventListener('click', () => {
    reportPanel.classList.add('hidden');
  });
}

// 2. Só ao enviar o formulário (#report-form), filtra, exibe manchas e preenche #report-output
if (reportForm) {
  reportForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const tipo = document.getElementById('calamity-type').value;
    const indice = document.getElementById('calamity-index').value;
    const ano = document.getElementById('calamity-year').value;

    const filteredRecords = calamityRecords.filter(r => {
      const matchTipo = !tipo || r.tipo === tipo;
      const matchIndice = !indice || indice === 'todos' || r.indice === indice;
      const matchAno = !ano || r.ano === ano;
      return matchTipo && matchIndice && matchAno;
    });

    renderCalamityCircles(filteredRecords);

    if (reportOutput) {
      reportOutput.classList.remove('hidden');
      if (filteredRecords.length === 0) {
        reportOutput.innerHTML = `<p>Nenhum registro encontrado para <strong>${tipo}</strong> (${ano}).</p>`;
      } else {
        const listItems = filteredRecords
          .map(r => `<li><strong>${r.bairro}</strong> — Índice: ${r.indice} (${r.ano})</li>`)
          .join('');
        reportOutput.innerHTML = `
          <p><strong>${filteredRecords.length}</strong> registro(s) encontrado(s) para <strong>${tipo}</strong> (${ano}):</p>
          <ul>${listItems}</ul>
        `;
      }
    }
  });
}


let routingControl = null;
const sidebarContent = document.getElementById('sidebar-content');
const sidebar = document.getElementById('sidebar');
const closeBtn = document.getElementById('close-btn');

// Função auxiliar que gera o ícone SVG na cor desejada
function createPinIcon(color) {
  return L.divIcon({
    className: 'custom-pin',
    html: `
      <svg width="30" height="42" viewBox="0 0 24 36" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C5.37 0 0 5.37 0 12c0 9 12 24 12 24s12-15 12-24c0-6.63-5.37-12-12-12z" fill="${color}" stroke="#ffffff" stroke-width="2"/>
        <circle cx="12" cy="12" r="5" fill="#ffffff"/>
      </svg>
    `,
    iconSize: [30, 42],
    iconAnchor: [15, 42]
  });
}

const redIcon = createPinIcon('#dc2626');
const blueIcon = createPinIcon('#2563eb');

// Criação dos marcadores com cor condicional
healthUnits.forEach(unit => {
  const isUBS = unit.type.toLowerCase().includes('básica') || unit.type.toLowerCase().includes('ubs');
  const selectedIcon = isUBS ? redIcon : blueIcon;

  const marker = L.marker(parseCoords(unit.coords), { icon: selectedIcon }).addTo(map);
  marker.on('click', () => {
    updateSidebar(unit);
  });
});

// Atualiza o painel com as informações de acesso e avaliações
function updateSidebar(unit) {
  const [lat, lng] = parseCoords(unit.coords);

  sidebar.classList.remove('hidden');
  sidebarContent.innerHTML = `
    <span class="unit-tag">${unit.type}</span>
    <h2>${unit.name}</h2>

    <p class="section-title">Infraestrutura da Rua</p>
    <p style="font-size: 0.85rem; color: #333;">${unit.streetInfo}</p>

    <p class="section-title">Histórico de Alagamento</p>
    <p style="font-size: 0.85rem; color: #333;">${unit.floodRisk}</p>

    <p class="section-title">Avaliação dos Usuários (${unit.ratings.totalReviews} votos)</p>
    
    <label style="font-size: 0.8rem; font-weight: 600;">Facilidade de Acesso: ${unit.ratings.easyAccessPct}%</label>
    <div class="progress-bar-container">
      <div class="progress-bar" style="width: ${unit.ratings.easyAccessPct}%;"></div>
    </div>

    <label style="font-size: 0.8rem; font-weight: 600;">Acesso por Transporte Público: ${unit.ratings.publicTransportPct}%</label>
    <div class="progress-bar-container">
      <div class="progress-bar" style="width: ${unit.ratings.publicTransportPct}%; background: #3b82f6;"></div>
    </div>

    <button type="button" class="route-btn" id="calc-route-btn">
      Calcular Rota até Aqui
    </button>
    <button type="button" class="eval-open-btn" id="toggle-eval-btn">
      Avaliar Unidade
    </button>

    <form id="eval-form-container" class="eval-form-box hidden">
      <div class="eval-question">
        <label>1. Como você classifica o acesso a esta unidade?</label>
        <div class="eval-options">
          <label><input type="radio" name="acesso" value="facil" required> Fácil</label>
          <label><input type="radio" name="acesso" value="medio"> Médio</label>
          <label><input type="radio" name="acesso" value="ruim"> Ruim</label>
        </div>
      </div>

      <div class="eval-question">
        <label>2. Como você avalia as ruas para chegar até a unidade?</label>
        <div class="eval-options">
          <label><input type="radio" name="ruas" value="boas" required> Boas</label>
          <label><input type="radio" name="ruas" value="regulares"> Regulares</label>
          <label><input type="radio" name="ruas" value="ruins"> Ruins</label>
        </div>
      </div>

      <div class="eval-question">
        <label>3. Caso você seja uma pessoa com deficiência, como avalia as políticas de inclusão e acessibilidade para sua locomoção dentro e fora da unidade?</label>
        <div class="eval-options">
          <label><input type="radio" name="pcd" value="boa"> Boa</label>
          <label><input type="radio" name="pcd" value="regular"> Regular</label>
          <label><input type="radio" name="pcd" value="ruim"> Ruim</label>
        </div>
      </div>

      <button type="submit" class="submit-eval-btn">Enviar Avaliação</button>
    </form>
  `;

  document.getElementById('calc-route-btn').addEventListener('click', () => {
    calculateRoute(lat, lng);
  });

  document.getElementById('toggle-eval-btn').addEventListener('click', () => {
    toggleEvaluationForm();
  });

  document.getElementById('eval-form-container').addEventListener('submit', (event) => {
    submitEvaluation(event, unit.id);
  });
}

// Função auxiliar que insere o botão de cancelar dentro do painel de rota
function addCancelButtonToRouting() {
  const routingContainer = document.querySelector('.leaflet-routing-container');
  if (routingContainer && !routingContainer.querySelector('.cancel-route-btn')) {
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'cancel-route-btn';
    cancelBtn.innerText = 'Cancelar Rota';
    cancelBtn.onclick = cancelRoute;
    routingContainer.prepend(cancelBtn);
  }
}

function createRoutingTo(originLat, originLng, destLat, destLng) {
  routingControl = L.Routing.control({
    waypoints: [
      L.latLng(originLat, originLng),
      L.latLng(destLat, destLng)
    ],
    routeWhileDragging: false,
    language: 'pt-BR'
  })
    .on('routesfound', addCancelButtonToRouting)
    .addTo(map);
}

// 5. Cálculo de Rota usando Leaflet Routing Machine e Geolocalização
function calculateRoute(destLat, destLng) {
  sidebar.classList.add('hidden');
  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        createRoutingTo(
          position.coords.latitude,
          position.coords.longitude,
          destLat,
          destLng
        );
      },
      () => {
        alert("Não foi possível obter sua localização. Traçando rota a partir do centro padrão.");
        createRoutingTo(-26.3045, -48.8487, destLat, destLng);
      }
    );
  } else {
    createRoutingTo(-26.3045, -48.8487, destLat, destLng);
  }
}

function toggleEvaluationForm() {
  const form = document.getElementById('eval-form-container');
  if (form) {
    form.classList.toggle('hidden');
  }
}

function submitEvaluation(event, unitId) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const acesso = formData.get('acesso');

  const unit = healthUnits.find(u => u.id === unitId);
  if (unit) {
    const votosPositivosAtuais = Math.round((unit.ratings.easyAccessPct / 100) * unit.ratings.totalReviews);
    const novoVotoPositivo = acesso === 'facil' ? 1 : 0;

    unit.ratings.totalReviews += 1;
    unit.ratings.easyAccessPct = Math.round(
      ((votosPositivosAtuais + novoVotoPositivo) / unit.ratings.totalReviews) * 100
    );

    alert("Avaliação enviada com sucesso! Obrigado por contribuir.");
    updateSidebar(unit);
  }
}

if (closeBtn) {
  closeBtn.addEventListener('click', () => {
    sidebar.classList.add('hidden');
  });
}

function cancelRoute() {
  if (routingControl) {
    map.removeControl(routingControl);
    routingControl = null;
  }
}