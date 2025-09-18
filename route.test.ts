import { GET, POST } from './route';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

describe('Clientes API', () => {
  beforeEach(async () => {
    await prisma.job.deleteMany();
    await prisma.cliente.deleteMany();
  });

  it('should create a new client', async () => {
    const request = new NextRequest('http://localhost/api/clientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        nome: 'Agencia Teste',
        pesoCliente: 4,
        observacoes: 'Cliente importante',
      }),
    });

    const response = await POST(request);
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data).toHaveProperty('id');
    expect(data.nome).toBe('Agencia Teste');
  });

  it('should return all clients', async () => {
    await prisma.cliente.create({
      data: { nome: 'Agencia A', pesoCliente: 3 },
    });
    await prisma.cliente.create({
      data: { nome: 'Agencia B', pesoCliente: 5 },
    });

    const request = new NextRequest('http://localhost/api/clientes', {
      method: 'GET',
    });

    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveLength(2);
    expect(data[0].nome).toBe('Agencia A');
  });
});

