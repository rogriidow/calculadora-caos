import '@testing-library/jest-dom';

// Mock the global fetch function
global.fetch = jest.fn((url, options) => {
  if (url.includes('/api/clientes')) {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body);
      return Promise.resolve({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ id: 'mock-client-id-' + Math.random(), ...body }),
      });
    } else if (options?.method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve([
          { id: 'mock-client-id-A', nome: 'Cliente A', pesoCliente: 5 },
          { id: 'mock-client-id-B', nome: 'Cliente B', pesoCliente: 3 },
          { id: 'mock-client-id-C', nome: 'Cliente C', pesoCliente: 1 },
        ]),
      });
    }
  } else if (url.includes('/api/jobs')) {
    if (options?.method === 'POST') {
      const body = JSON.parse(options.body);
      return Promise.resolve({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ id: 'mock-job-id-' + Math.random(), ...body, cliente: { nome: 'Mock Client' } }),
      });
    } else if (options?.method === 'GET') {
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve([
          // Mock jobs for job count
          { id: 'job1', clienteId: 'mock-client-id-A', nomeJob: 'Job Urgente A', dataEntrega: '2025-09-12', dataPedido: '2025-09-10', ehImpresso: true, ehComemorativa: false, cliente: { nome: 'Cliente A' } },
          { id: 'job2', clienteId: 'mock-client-id-B', nomeJob: 'Job Agendar B', dataEntrega: '2025-10-10', dataPedido: '2025-09-10', ehImpresso: false, ehComemorativa: false, cliente: { nome: 'Cliente B' } },
          { id: 'job3', clienteId: 'mock-client-id-C', nomeJob: 'Job Delegar C', dataEntrega: '2025-09-11', dataPedido: '2025-09-10', ehImpresso: false, ehComemorativa: false, cliente: { nome: 'Cliente C' } },
        ]),
      });
    }
  } else if (url.includes('/api/calcular')) {
    if (options?.method === 'POST') {
      // Mock the calculation logic
      const mockJobs = [
        { id: 'job1', nomeJob: 'Job Urgente A', cliente: { nome: 'Cliente A' }, urgencia: 1.0, importancia: 0.7, quadrante: 'Q1 Fazer agora', dataEntregaEfetiva: '2025-09-12', justificativa: 'Mock Justificativa', score: 1.7 },
        { id: 'job3', nomeJob: 'Job Delegar C', cliente: { nome: 'Cliente C' }, urgencia: 1.0, importancia: 0.3, quadrante: 'Q3 Delegar', dataEntregaEfetiva: '2025-09-11', justificativa: 'Mock Justificativa', score: 1.3 },
        { id: 'job2', nomeJob: 'Job Agendar B', cliente: { nome: 'Cliente B' }, urgencia: 0.2, importancia: 0.5, quadrante: 'Q2 Agendar', dataEntregaEfetiva: '2025-10-10', justificativa: 'Mock Justificativa', score: 0.7 },
      ];
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ totalJobs: 3, jobs: mockJobs }),
      });
    }
  } else if (url.includes('/api/export')) {
    return Promise.resolve({
      ok: true,
      status: 200,
      blob: () => Promise.resolve(new Blob(['mock,csv,data'], { type: 'text/csv' })),
    });
  }
  return Promise.reject(new Error(`Unhandled fetch request: ${url}`));
});


