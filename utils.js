// utils.js

// 1. Regra de Negócio: Classifica o nível de alagamento com base na lâmina d'água (em cm)
export function classificarAlagamento(alturaAguaCm) {
  if (alturaAguaCm < 0) {
    throw new Error("A altura da água não pode ser negativa");
  }
  if (alturaAguaCm <= 15) {
    return { nivel: "Leve", cor: "#1e90ff" }; // Azul
  }
  if (alturaAguaCm <= 40) {
    return { nivel: "Moderado", cor: "#ffd700" }; // Amarelo
  }
  return { nivel: "Grave", cor: "#dc143c" }; // Vermelho
}

// 2. Cálculo: Recalcula a porcentagem de facilidade de acesso ao receber um novo voto
export function calcularNovaPorcentagemAcesso(porcentagemAtual, totalVotos, votoPositivo) {
  if (totalVotos < 0 || porcentagemAtual < 0 || porcentagemAtual > 100) {
    throw new Error("Dados de avaliação inválidos");
  }
  const votosPositivosAnteriores = Math.round((porcentagemAtual / 100) * totalVotos);
  const novosPositivos = votoPositivo ? votosPositivosAnteriores + 1 : votosPositivosAnteriores;
  const novoTotal = totalVotos + 1;

  return Math.round((novosPositivos / novoTotal) * 100);
}

// 3. Validação: Verifica se as coordenadas geográficas de uma unidade de saúde são válidas
export function validarCoordenadas(lat, lng) {
  const latValida = typeof lat === "number" && !Number.isNaN(lat) && lat >= -90 && lat <= 90;
  const lngValida = typeof lng === "number" && !Number.isNaN(lng) && lng >= -180 && lng <= 180;
  return latValida && lngValida;
}