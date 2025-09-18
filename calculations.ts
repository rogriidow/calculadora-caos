import { Job, Cliente } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';

export interface CalculationParams {
  alpha: number;
  urgencyThreshold: number;
  importanceThreshold: number;
  antecedenciaDiasComemorativa: number;
  bonusImpresso: number;
  bonusComemorativa: number;
  bonusCombo: number;
}

const configPath = path.join(process.cwd(), 'src/config/parametros.json');

export const loadCalculationParams = async (): Promise<CalculationParams> => {
  try {
    const fileContents = await fs.readFile(configPath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error('Erro ao carregar parâmetros de cálculo, usando defaults:', error);
    // Fallback to default values if file not found or error parsing
    return {
      alpha: 0.6,
      urgencyThreshold: 0.6,
      importanceThreshold: 0.6,
      antecedenciaDiasComemorativa: 15,
      bonusImpresso: 0.15,
      bonusComemorativa: 0.25,
      bonusCombo: 0.10,
    };
  }
};

// Helper para calcular dias entre duas datas
const diasEntre = (d1: Date, d2: Date): number => {
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Função para calcular Urgência (U)
export const calculateUrgencia = (job: Job, params: CalculationParams): number => {
  let dataEntregaEfetiva = job.dataEntrega;

  if (job.ehComemorativa && job.dataComemorativa) {
    const comemorativaDate = new Date(job.dataComemorativa);
    comemorativaDate.setDate(comemorativaDate.getDate() - params.antecedenciaDiasComemorativa);
    dataEntregaEfetiva = comemorativaDate;
  }

  const deltaDias = Math.max(0, diasEntre(new Date(job.dataPedido), dataEntregaEfetiva));

  let scoreTemporal: number;
  if (deltaDias <= 2) {
    scoreTemporal = 1.0;
  } else if (deltaDias <= 5) {
    scoreTemporal = 0.8;
  } else if (deltaDias <= 10) {
    scoreTemporal = 0.5;
  } else {
    scoreTemporal = 0.2;
  }

  let bonus = 0;
  if (job.ehImpresso) {
    bonus += params.bonusImpresso;
  }
  if (job.ehComemorativa) {
    bonus += params.bonusComemorativa;
  }
  if (job.ehImpresso && job.ehComemorativa) {
    bonus += params.bonusCombo;
  }

  return Math.min(1, Math.max(0, scoreTemporal + bonus));
};

// Função para calcular Importância (I)
export const calculateImportancia = (job: Job, cliente: Cliente, params: CalculationParams): number => {
  // Componente B (cliente)
  const iCliente = (cliente.pesoCliente - 1) / 4;

  // Componente C (tipo de job derivado)
  let iTipo = 0.5; // Base
  if (job.ehImpresso) {
    iTipo += 0.15;
  }
  if (job.ehComemorativa) {
    iTipo += 0.10;
  }
  if (job.ehImpresso && job.ehComemorativa) {
    iTipo += 0.10; // Adicional para combo
  }
  iTipo = Math.min(1, Math.max(0, iTipo)); // Clamp 0-1

  // Mistura B+C
  return Math.min(1, Math.max(0, params.alpha * iCliente + (1 - params.alpha) * iTipo));
};

// Função para mapear para quadrantes da matriz de Eisenhower
export const getEisenhowerQuadrant = (urgencia: number, importancia: number, params: CalculationParams): string => {
  const isUrgente = urgencia >= params.urgencyThreshold;
  const isImportante = importancia >= params.importanceThreshold;

  if (isUrgente && isImportante) return "Q1 Fazer agora";
  if (isImportante && !isUrgente) return "Q2 Agendar";
  if (isUrgente && !isImportante) return "Q3 Delegar";
  return "Q4 Eliminar";
};

// Função para ordenação final
export const compareJobs = (jobA: { urgencia: number; importancia: number; quadrante: string; dataEntregaEfetiva: Date; nomeJob: string }, jobB: { urgencia: number; importancia: number; quadrante: string; dataEntregaEfetiva: Date; nomeJob: string }): number => {
  const quadranteOrder = {
    "Q1 Fazer agora": 1,
    "Q2 Agendar": 2,
    "Q3 Delegar": 3,
    "Q4 Eliminar": 4,
  };

  // 1. Ordenar por quadrante (Q1→Q2→Q3→Q4)
  const diffQuadrante = quadranteOrder[jobA.quadrante] - quadranteOrder[jobB.quadrante];
  if (diffQuadrante !== 0) return diffQuadrante;

  // 2. Depois Urgência desc
  const diffUrgencia = jobB.urgencia - jobA.urgencia;
  if (diffUrgencia !== 0) return diffUrgencia;

  // 3. Depois Importância desc
  const diffImportancia = jobB.importancia - jobA.importancia;
  if (diffImportancia !== 0) return diffImportancia;

  // 4. Desempate por data_entrega_efetiva asc
  const diffDataEntrega = jobA.dataEntregaEfetiva.getTime() - jobB.dataEntregaEfetiva.getTime();
  if (diffDataEntrega !== 0) return diffDataEntrega;

  // 5. Desempate por nome_job asc
  return jobA.nomeJob.localeCompare(jobB.nomeJob);
};

