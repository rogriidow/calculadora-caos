import { calculateUrgencia, calculateImportancia, getEisenhowerQuadrant, compareJobs, loadCalculationParams } from './calculations';
import { Job, Cliente } from '@prisma/client';

describe("Calculations", () => {
  let defaultParams: any;

  beforeAll(async () => {
    defaultParams = await loadCalculationParams();
  });

  const mockCliente: Cliente = {
    id: "cliente1",
    nome: "Cliente Teste",
    pesoCliente: 3,
    observacoes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockJobBase: Job = {
    id: "job1",
    clienteId: "cliente1",
    nomeJob: "Job Teste",
    descricao: null,
    dataPedido: new Date("2025-09-01T00:00:00.000Z"),
    dataEntrega: new Date("2025-09-10T00:00:00.000Z"),
    ehImpresso: false,
    ehComemorativa: false,
    dataComemorativa: null,
    parametrosExtras: null,
    status: "Pendente",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe("calculateUrgencia", () => {
    it("should calculate urgency correctly for a normal job", () => {
      const job = { ...mockJobBase, dataEntrega: new Date("2025-09-03T00:00:00.000Z") }; // 2 days
      const urgency = calculateUrgencia(job, defaultParams);
      expect(urgency).toBeCloseTo(1.0);
    });

    it("should apply bonus for printed job", () => {
      const job = { ...mockJobBase, ehImpresso: true, dataEntrega: new Date("2025-09-03T00:00:00.000Z") };
      const urgency = calculateUrgencia(job, defaultParams);
      expect(urgency).toBeCloseTo(1.0);
    });

    it("should apply bonus for commemorative job with D-15 rule", () => {
      const job = { ...mockJobBase, ehComemorativa: true, dataComemorativa: new Date("2025-09-16T00:00:00.000Z") }; // D-15 -> Sep 1st
      const urgency = calculateUrgencia(job, defaultParams);
      expect(urgency).toBeCloseTo(1.0);
    });

    it("should apply bonus for combo (printed + commemorative)", () => {
      const job = { ...mockJobBase, ehImpresso: true, ehComemorativa: true, dataComemorativa: new Date("2025-09-16T00:00:00.000Z") };
      const urgency = calculateUrgencia(job, defaultParams);
      expect(urgency).toBeCloseTo(1.0);
    });

    it("should handle longer delivery windows", () => {
      const job = { ...mockJobBase, dataEntrega: new Date("2025-09-15T00:00:00.000Z") }; // 14 days
      const urgency = calculateUrgencia(job, defaultParams);
      expect(urgency).toBeCloseTo(0.2);
    });
  });

  describe("calculateImportancia", () => {
    it("should calculate importance correctly for a base job and client", () => {
      const importance = calculateImportancia(mockJobBase, mockCliente, defaultParams);
      expect(importance).toBeCloseTo(0.6 * ((3 - 1) / 4) + (1 - 0.6) * 0.5); // 0.6 * 0.5 + 0.4 * 0.5 = 0.3 + 0.2 = 0.5
    });

    it("should apply bonus for printed job type", () => {
      const job = { ...mockJobBase, ehImpresso: true };
      const importance = calculateImportancia(job, mockCliente, defaultParams);
      // I_cliente = 0.5
      // I_tipo = 0.5 + 0.15 = 0.65
      // I = 0.6 * 0.5 + 0.4 * 0.65 = 0.3 + 0.26 = 0.56
      expect(importance).toBeCloseTo(0.56);
    });

    it("should apply bonus for commemorative job type", () => {
      const job = { ...mockJobBase, ehComemorativa: true };
      const importance = calculateImportancia(job, mockCliente, defaultParams);
      // I_cliente = 0.5
      // I_tipo = 0.5 + 0.10 = 0.6
      // I = 0.6 * 0.5 + 0.4 * 0.6 = 0.3 + 0.24 = 0.54
      expect(importance).toBeCloseTo(0.54);
    });

    it("should apply bonus for combo job type", () => {
      const job = { ...mockJobBase, ehImpresso: true, ehComemorativa: true };
      const importance = calculateImportancia(job, mockCliente, defaultParams);
      // I_cliente = 0.5
      // I_tipo = 0.5 + 0.15 + 0.10 + 0.10 = 0.85
      // I = 0.6 * 0.5 + 0.4 * 0.85 = 0.3 + 0.34 = 0.64
      expect(importance).toBeCloseTo(0.64);
    });
  });

  describe("getEisenhowerQuadrant", () => {
    it("should return Q1 for high urgency and high importance", () => {
      expect(getEisenhowerQuadrant(0.7, 0.7, defaultParams)).toBe("Q1 Fazer agora");
    });

    it("should return Q2 for low urgency and high importance", () => {
      expect(getEisenhowerQuadrant(0.5, 0.7, defaultParams)).toBe("Q2 Agendar");
    });

    it("should return Q3 for high urgency and low importance", () => {
      expect(getEisenhowerQuadrant(0.7, 0.5, defaultParams)).toBe("Q3 Delegar");
    });

    it("should return Q4 for low urgency and low importance", () => {
      expect(getEisenhowerQuadrant(0.5, 0.5, defaultParams)).toBe("Q4 Eliminar");
    });
  });

  describe("compareJobs", () => {
    const jobA = { urgencia: 0.8, importancia: 0.9, quadrante: "Q1 Fazer agora", dataEntregaEfetiva: new Date("2025-09-05"), nomeJob: "Job A" };
    const jobB = { urgencia: 0.7, importancia: 0.8, quadrante: "Q1 Fazer agora", dataEntregaEfetiva: new Date("2025-09-06"), nomeJob: "Job B" };
    const jobC = { urgencia: 0.8, importancia: 0.9, quadrante: "Q2 Agendar", dataEntregaEfetiva: new Date("2025-09-05"), nomeJob: "Job C" };
    const jobD = { urgencia: 0.8, importancia: 0.9, quadrante: "Q1 Fazer agora", dataEntregaEfetiva: new Date("2025-09-05"), nomeJob: "Job D" };

    it("should prioritize Q1 over Q2", () => {
      expect(compareJobs(jobA, jobC)).toBeLessThan(0);
      expect(compareJobs(jobC, jobA)).toBeGreaterThan(0);
    });

    it("should prioritize higher urgency within the same quadrant", () => {
      expect(compareJobs(jobA, jobB)).toBeLessThan(0);
      expect(compareJobs(jobB, jobA)).toBeGreaterThan(0);
    });

    it("should prioritize higher importance within the same quadrant and urgency", () => {
      const jobE = { urgencia: 0.8, importancia: 0.7, quadrante: "Q1 Fazer agora", dataEntregaEfetiva: new Date("2025-09-05"), nomeJob: "Job E" };
      expect(compareJobs(jobA, jobE)).toBeLessThan(0);
      expect(compareJobs(jobE, jobA)).toBeGreaterThan(0);
    });

    it("should prioritize earlier dataEntregaEfetiva for tie-breaking", () => {
      const jobF = { urgencia: 0.8, importancia: 0.9, quadrante: "Q1 Fazer agora", dataEntregaEfetiva: new Date("2025-09-04"), nomeJob: "Job F" };
      expect(compareJobs(jobA, jobF)).toBeGreaterThan(0);
      expect(compareJobs(jobF, jobA)).toBeLessThan(0);
    });

    it("should prioritize nomeJob alphabetically for final tie-breaking", () => {
      expect(compareJobs(jobA, jobD)).toBeLessThan(0);
      expect(compareJobs(jobD, jobA)).toBeGreaterThan(0);
    });
  });
});

