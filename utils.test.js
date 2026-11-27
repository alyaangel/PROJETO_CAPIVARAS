// utils.test.js
import { describe, it, expect } from 'vitest';
import {
  classificarAlagamento,
  calcularNovaPorcentagemAcesso,
  validarCoordenadas
} from './utils.js';

describe('Regras de Negócio - Projeto Capivaras', () => {

  // Teste Unitário 1: Classificação de Risco de Alagamento
  it('deve classificar corretamente o nível e a cor do alagamento conforme a altura da água', () => {
    expect(classificarAlagamento(10)).toEqual({ nivel: 'Leve', cor: '#1e90ff' });
    expect(classificarAlagamento(25)).toEqual({ nivel: 'Moderado', cor: '#ffd700' });
    expect(classificarAlagamento(55)).toEqual({ nivel: 'Grave', cor: '#dc143c' });
    expect(() => classificarAlagamento(-5)).toThrow('A altura da água não pode ser negativa');
  });

  // Teste Unitário 2: Cálculo de Porcentagem de Avaliações
  it('deve recalcular corretamente a porcentagem de acesso fácil após um novo voto', () => {
    // Ex: 80% de 10 votos (8 positivos) + 1 voto positivo = 9/11 -> 82%
    expect(calcularNovaPorcentagemAcesso(80, 10, true)).toBe(82);

    // Ex: 50% de 4 votos (2 positivos) + 1 voto negativo = 2/5 -> 40%
    expect(calcularNovaPorcentagemAcesso(50, 4, false)).toBe(40);
  });

  // Teste Unitário 3: Validação de Coordenadas Geográficas
  it('deve validar corretamente latitudes e longitudes das unidades de saúde', () => {
    // Coordenadas reais de Joinville/SC
    expect(validarCoordenadas(-26.3045, -48.8487)).toBe(true);

    // Coordenadas fora dos limites terrestres
    expect(validarCoordenadas(-95.0000, -48.8487)).toBe(false);
    expect(validarCoordenadas(-26.3045, 200.0000)).toBe(false);
    expect(validarCoordenadas("invalido", -48.8487)).toBe(false);
  });

});