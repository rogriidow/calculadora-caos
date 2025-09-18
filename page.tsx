import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Cliente {
  id: string;
  nome: string;
}

interface Job {
  id: string;
  clienteId: string;
  nomeJob: string;
  descricao?: string;
  dataPedido: string;
  dataEntrega: string;
  ehImpresso: boolean;
  ehComemorativa: boolean;
  dataComemorativa?: string;
  status: string;
  cliente: Cliente;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [formData, setFormData] = useState({
    clienteId: '',
    nomeJob: '',
    descricao: '',
    dataPedido: '',
    dataEntrega: '',
    ehImpresso: false,
    ehComemorativa: false,
    dataComemorativa: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchJobsAndClients = async () => {
    try {
      const [jobsRes, clientsRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/clientes'),
      ]);

      if (!jobsRes.ok) throw new Error(`HTTP error! Jobs status: ${jobsRes.status}`);
      if (!clientsRes.ok) throw new Error(`HTTP error! Clients status: ${clientsRes.status}`);

      const jobsData = await jobsRes.json();
      const clientsData = await clientsRes.json();

      setJobs(jobsData);
      setClientes(clientsData);
      if (clientsData.length > 0 && !formData.clienteId) {
        setFormData((prev) => ({ ...prev, clienteId: clientsData[0].id }));
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobsAndClients();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error ? JSON.stringify(errorData.error) : `HTTP error! status: ${res.status}`);
      }
      setFormData({
        clienteId: clientes.length > 0 ? clientes[0].id : '',
        nomeJob: '',
        descricao: '',
        dataPedido: '',
        dataEntrega: '',
        ehImpresso: false,
        ehComemorativa: false,
        dataComemorativa: '',
      });
      fetchJobsAndClients(); // Refresh the list
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container mx-auto p-4">Carregando jobs...</div>;
  if (error) return <div className="container mx-auto p-4 text-red-600">Erro: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="container mx-auto bg-white shadow-md rounded-lg p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Gerenciar Jobs</h1>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Adicionar Novo Job</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="clienteId" className="block text-sm font-medium text-gray-700">Cliente</label>
              <select
                id="clienteId"
                name="clienteId"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                value={formData.clienteId}
                onChange={handleChange}
                required
              >
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="nomeJob" className="block text-sm font-medium text-gray-700">Nome do Job</label>
              <input
                type="text"
                id="nomeJob"
                name="nomeJob"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                value={formData.nomeJob}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="descricao" className="block text-sm font-medium text-gray-700">Descrição (Opcional)</label>
              <textarea
                id="descricao"
                name="descricao"
                rows={3}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                value={formData.descricao}
                onChange={handleChange}
              ></textarea>
            </div>
            <div>
              <label htmlFor="dataPedido" className="block text-sm font-medium text-gray-700">Data do Pedido</label>
              <input
                type="date"
                id="dataPedido"
                name="dataPedido"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                value={formData.dataPedido}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label htmlFor="dataEntrega" className="block text-sm font-medium text-gray-700">Data de Entrega</label>
              <input
                type="date"
                id="dataEntrega"
                name="dataEntrega"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                value={formData.dataEntrega}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="ehImpresso"
                name="ehImpresso"
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                checked={formData.ehImpresso}
                onChange={handleChange}
              />
              <label htmlFor="ehImpresso" className="ml-2 block text-sm text-gray-900">É Impresso?</label>
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="ehComemorativa"
                name="ehComemorativa"
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                checked={formData.ehComemorativa}
                onChange={handleChange}
              />
              <label htmlFor="ehComemorativa" className="ml-2 block text-sm text-gray-900">É Comemorativa?</label>
            </div>
            {formData.ehComemorativa && (
              <div>
                <label htmlFor="dataComemorativa" className="block text-sm font-medium text-gray-700">Data Comemorativa</label>
                <input
                  type="date"
                  id="dataComemorativa"
                  name="dataComemorativa"
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                  value={formData.dataComemorativa}
                  onChange={handleChange}
                  required={formData.ehComemorativa}
                />
              </div>
            )}
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              Adicionar Job
            </button>
          </form>
        </div>

        <div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Jobs Cadastrados</h2>
          {jobs.length === 0 ? (
            <p>Nenhum job cadastrado ainda.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {jobs.map((job) => (
                <li key={job.id} className="py-4 flex justify-between items-center">
                  <div>
                    <p className="text-lg font-medium text-gray-900">{job.nomeJob} (Cliente: {job.cliente.nome})</p>
                    <p className="text-sm text-gray-500">Entrega: {job.dataEntrega} | Pedido: {job.dataPedido}</p>
                    {job.ehImpresso && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 mr-2">Impresso</span>}
                    {job.ehComemorativa && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">Comemorativa ({job.dataComemorativa})</span>}
                  </div>
                  <Link href={`/jobs/${job.id}`}>
                    <a className="text-indigo-600 hover:text-indigo-900">Ver/Editar</a>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

