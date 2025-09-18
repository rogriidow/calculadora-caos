import './e2e.test.tsx';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ClientesPage from './clientes/page';
import JobsPage from './jobs/page';
import CalcularPage from './calcular/page';
import { prisma } from '@/lib/prisma';

// Mock Next.js router for Link components
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  usePathname: () => '/',
}));

describe('End-to-End Flow', () => {
  beforeEach(async () => {
    // Clean up database before each test

  });

  it('should allow creating clients, jobs, and calculating priorities', async () => {
    render(<ClientesPage />);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Gerenciar Clientes/i })).toBeInTheDocument());

    // 1. Create Client 1
    fireEvent.change(screen.getByLabelText(/Nome do Cliente/i), { target: { value: 'Cliente A' } });
    fireEvent.change(screen.getByLabelText(/Peso do Cliente/i), { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: /Adicionar Cliente/i }));
    await waitFor(() => expect(screen.getByText(/Cliente A/i)).toBeInTheDocument());

    // 2. Create Client 2
    fireEvent.change(screen.getByLabelText(/Nome do Cliente/i), { target: { value: 'Cliente B' } });
    fireEvent.change(screen.getByLabelText(/Peso do Cliente/i), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Adicionar Cliente/i }));
    await waitFor(() => expect(screen.getByText(/Cliente B/i)).toBeInTheDocument());

    // 3. Create Client 3
    fireEvent.change(screen.getByLabelText(/Nome do Cliente/i), { target: { value: 'Cliente C' } });
    fireEvent.change(screen.getByLabelText(/Peso do Cliente/i), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Adicionar Cliente/i }));
    await waitFor(() => expect(screen.getByText(/Cliente C/i)).toBeInTheDocument());

    // Navigate to Jobs page
    render(<JobsPage />);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Gerenciar Jobs/i })).toBeInTheDocument());

    // Get client IDs for job creation (these will be mock IDs from jest.setup.js)
    const clients = await fetch('/api/clie    // Client IDs will be dynamically assigned by the mock fetch
    let clienteAId: string | undefined;
    let clienteBId: string | undefined;
    let clienteCId: string | undefined;

    // 4. Create Job 1 (Cliente A, Urgente, Importante)
    fireEvent.change(screen.getByLabelText(/Cliente/i), { target: { value: clienteAId } });
    fireEvent.change(screen.getByLabelText(/Nome do Job/i), { target: { value: 'Job Urgente A' } });
    fireEvent.change(screen.getByLabelText(/Data do Pedido/i), { target: { value: '2025-09-10' } });
    fireEvent.change(screen.getByLabelText(/Data de Entrega/i), { target: { value: '2025-09-12' } });
    fireEvent.click(screen.getByLabelText(/É Impresso?/i));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar Job/i }));
    await waitFor(() => expect(screen.getByText(/Job Urgente A/i)).toBeInTheDocument());

    // 5. Create Job 2 (Cliente B, Importante, Não Urgente)
    fireEvent.change(screen.getByLabelText(/Cliente/i), { target: { value: clienteBId } });
    fireEvent.change(screen.getByLabelText(/Nome do Job/i), { target: { value: 'Job Agendar B' } });
    fireEvent.change(screen.getByLabelText(/Data do Pedido/i), { target: { value: '2025-09-10' } });
    fireEvent.change(screen.getByLabelText(/Data de Entrega/i), { target: { value: '2025-10-10' } });
    fireEvent.click(screen.getByLabelText(/É Impresso?/i));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar Job/i }));
    await waitFor(() => expect(screen.getByText(/Job Agendar B/i)).toBeInTheDocument());

    // 6. Create Job 3 (Cliente C, Urgente, Não Importante)
    fireEvent.change(screen.getByLabelText(/Cliente/i), { target: { value: clienteCId } });
    fireEvent.change(screen.getByLabelText(/Nome do Job/i), { target: { value: 'Job Delegar C' } });
    fireEvent.change(screen.getByLabelText(/Data do Pedido/i), { target: { value: '2025-09-10' } });
    fireEvent.change(screen.getByLabelText(/Data de Entrega/i), { target: { value: '2025-09-11' } });
    fireEvent.click(screen.getByLabelText(/É Impresso?/i));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar Job/i }));
    await waitFor(() => expect(screen.getByText(/Job Delegar C/i)).toBeInTheDocument());

    // Navigate to Calculate page
    render(<CalcularPage />);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Calcular Prioridades/i })).toBeInTheDocument());

    // Calculate priorities
    fireEvent.click(screen.getByRole('button', { name: /Calcular Prioridades/i }));
    await waitFor(() => expect(screen.getByText(/Resultados da Priorização/i)).toBeInTheDocument());

    // Verify calculated jobs (order and quadrant)
    const jobRows = screen.getAllByRole('row').slice(1); // Skip header row
    expect(jobRows).toHaveLength(3);

    // Expect Q1 job first
    expect(jobRows[0]).toHaveTextContent(/Job Urgente A/i);
    expect(jobRows[0]).toHaveTextContent(/Q1 Fazer agora/i);

    // Expect Q3 job second (due to higher urgency than Q2)
    expect(jobRows[1]).toHaveTextContent(/Job Delegar C/i);
    expect(jobRows[1]).toHaveTextContent(/Q3 Delegar/i);

    // Expect Q2 job third
    expect(jobRows[2]).toHaveTextContent(/Job Agendar B/i);
    expect(jobRows[2]).toHaveTextContent(/Q2 Agendar/i);
  });
});

