import '@testing-library/jest-dom';
import 'whatwg-fetch';

let mockClients: any[] = [];
let mockJobs: any[] = [];

// Mock the global fetch function
global.fetch = jest.fn((url, options) => {
  const urlString = url.toString();

  if (urlString.includes('/api/clientes')) {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body as string);
      const newClient = { id: 'mock-client-id-' + (mockClients.length + 1), ...body };
      mockClients.push(newClient);
      return Promise.resolve({
        ok: true,
        status: 201,
        json: () => Promise.resolve(newClient),
      } as Response);
    } else if (options?.method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockClients),
      } as Response);
    }
  } else if (urlString.includes('/api/jobs')) {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body as string);
      const newJob = { id: 'mock-job-id-' + (mockJobs.length + 1), ...body, cliente: mockClients.find(c => c.id === body.clienteId) };
      mockJobs.push(newJob);
      return Promise.resolve({
        ok: true,
        status: 201,
        json: () => Promise.resolve(newJob),
      } as Response);
    } else if (options?.method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockJobs),
      } as Response);
    }
  } else if (urlString.includes('/api/calcular')) {
    if (options?.method === 'POST') {
      // Simplified mock calculation for E2E
      const calculated = mockJobs.map(job => ({
        ...job,
        urgencia: job.nomeJob.includes('Urgente') ? 1.0 : 0.2,
        importancia: job.nomeJob.includes('Importante') ? 0.7 : 0.3,
        quadrante: job.nomeJob.includes('Urgente') && job.nomeJob.includes('Importante') ? 'Q1 Fazer agora' :
                   job.nomeJob.includes('Importante') ? 'Q2 Agendar' :
                   job.nomeJob.includes('Urgente') ? 'Q3 Delegar' : 'Q4 Eliminar',
        dataEntregaEfetiva: job.dataEntrega,
        justificativa: 'Mock Justificativa',
        score: 1.0,
      }));
      // Sort for predictable order in test assertions
      calculated.sort((a, b) => {
        const qOrder: { [key: string]: number } = { 'Q1 Fazer agora': 1, 'Q2 Agendar': 2, 'Q3 Delegar': 3, 'Q4 Eliminar': 4 };
        const diffQ = qOrder[a.quadrante] - qOrder[b.quadrante];
        if (diffQ !== 0) return diffQ;
        return b.urgencia - a.urgencia;
      });

      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ totalJobs: calculated.length, jobs: calculated }),
      } as Response);
    }
  } else if (urlString.includes('/api/export')) {
    return Promise.resolve({
      ok: true,
      status: 200,
      blob: () => Promise.resolve(new Blob(['mock,csv,data'], { type: 'text/csv' })),
    } as Response);
  }
  return Promise.reject(new Error(`Unhandled fetch request: ${urlString}`));
});

// Reset mocks before each test
beforeEach(() => {
  mockClients = [];
  mockJobs = [];
  (global.fetch as jest.Mock).mockClear();
});


