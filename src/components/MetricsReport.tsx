import React, {useState, useEffect} from "react";
import { useNavigate } from "react-router-dom";
import { getAuthenticatedUser, getMetricsData } from "../api/apiService";
import type { User, Metric, MetricsResponse } from "../api/apiService";

interface State {
  page: number;
  startDate: string;
  endDate: string;
  ordering: string;
}

// Função utilitária para formatar o custo de forma segura
const formatCost = (cost: number | string | null | undefined): string => {
    // Trata null/undefined imediatamente
    if (cost === null || cost === undefined) {
        return 'N/A';
    }
    
    // 1. Tenta converter para número (NaN se falhar)
    const numericCost = Number(cost);

    // 2. Verifica se a conversão resultou em um número finito válido
    if (isNaN(numericCost) || !isFinite(numericCost)) {
        return 'N/A';
    }

    // 3. Formata com duas casas decimais
    return numericCost.toFixed(2);
};


const MetricsReport: React.FC = () => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<State>({
    page: 1,
    startDate: '',
    endDate: '',
    ordering: '-date',
  });
  const [pagination, setPagination] = useState<Omit<MetricsResponse, 'results'>>({
    next: null,
    previous: null,
    count: 0,
  });
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    navigate('/login');
  };

  const fetchData = async () => {
    setLoading(true);
    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      logout();
      return;
    }

    try {
      const data = await getMetricsData(
        accessToken,
        state.page,
        state.ordering,
        state.startDate,
        state.endDate
      );
      setMetrics(data.results);
      setPagination({ next: data.next, previous: data.previous, count: data.count });
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      if (error instanceof Error && error.message === 'Token expirado ou inválido') {
        logout();
      }
      setMetrics([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = () => {
    setState(prevState => ({ ...prevState, page: 1 }));
    // A chamada fetchData é disparada pelo useEffect que monitora o estado
  };

  const handleClear = () => {
    setState(prevState => ({ ...prevState, page: 1, startDate: '', endDate: '' }));
    // A chamada fetchData é disparada pelo useEffect que monitora o estado
  };

  const handleSort = (sortKey: string) => {
    setState(prevState => ({
      ...prevState,
      ordering: prevState.ordering === sortKey ? `-${sortKey}` : sortKey,
      page: 1,
    }));
  };

  const renderSortIndicator = (key: string): string => {
    if (state.ordering === key) return '▲';
    if (state.ordering === `-${key}`) return '▼';
    return '•';
  };

  // Efeito para buscar o usuário na montagem
  useEffect(() => {
    const init = async () => {
      const accessToken = localStorage.getItem('accessToken');
      if (!accessToken) {
        logout();
        return;
      }
      try {
        const userData = await getAuthenticatedUser(accessToken);
        setUser(userData);
      } catch (error) {
        console.error('Erro ao autenticar:', error);
        logout();
      }
    };
    init();
  }, []);

  // Efeito para buscar os dados das métricas ao mudar estado (paginação, ordenação, filtros)
  useEffect(() => {
    if (user) {
      fetchData();
    }
    //
  }, [state.page, state.ordering, user, state.startDate, state.endDate]);


  return (
    <div className="bg-gray-100 min-h-screen p-5">
      <div className="max-w-7xl mx-auto bg-white p-6 md:p-8 rounded-lg shadow-md">
        <div className="flex justify-between items-center border-b-2 border-blue-500 pb-4 mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Relatório de Métricas</h1>
          <button
            onClick={logout}
            className="bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors"
          >
            Sair
          </button>
        </div>

        <div className="bg-gray-100 p-4 rounded-md mb-6 flex flex-wrap items-center gap-4">
          <label className="font-semibold text-gray-700" htmlFor="start_date">Data Início:</label>
          <input
            type="date"
            id="start_date"
            value={state.startDate}
            onChange={(e) => setState({ ...state, startDate: e.target.value })}
            className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400"
          />
          <label className="font-semibold text-gray-700" htmlFor="end_date">Data Fim:</label>
          <input
            type="date"
            id="end_date"
            value={state.endDate}
            onChange={(e) => setState({ ...state, endDate: e.target.value })}
            className="p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400"
          />
          <button
            onClick={handleFilter}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors"
          >
            Filtrar
          </button>
          <button
            onClick={handleClear}
            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition-colors"
          >
            Limpar
          </button>
        </div>

        {loading ? (
          <div className="text-center py-5 text-lg text-gray-600">
            Carregando os dados...
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg shadow-sm">
              <table className="min-w-full bg-white">
                <thead className="bg-blue-500 text-white sticky top-0">
                  <tr>
                    <th className="p-3 text-left cursor-pointer" onClick={() => handleSort('date')}>Data <span className="ml-1 text-xs">{renderSortIndicator('date')}</span></th>
                    <th className="p-3 text-left cursor-pointer" onClick={() => handleSort('campaign_id')}>ID Campanha <span className="ml-1 text-xs">{renderSortIndicator('campaign_id')}</span></th>
                    <th className="p-3 text-left cursor-pointer" onClick={() => handleSort('clicks')}>Cliques <span className="ml-1 text-xs">{renderSortIndicator('clicks')}</span></th>
                    <th className="p-3 text-left cursor-pointer" onClick={() => handleSort('impressions')}>Impressões <span className="ml-1 text-xs">{renderSortIndicator('impressions')}</span></th>
                    <th className="p-3 text-left cursor-pointer" onClick={() => handleSort('conversions')}>Conversões <span className="ml-1 text-xs">{renderSortIndicator('conversions')}</span></th>
                    {user?.role === 'admin' && (
                      <th className="p-3 text-left cursor-pointer" onClick={() => handleSort('cost_micros')}>Custo (R$) <span className="ml-1 text-xs">{renderSortIndicator('cost_micros')}</span></th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {metrics.length > 0 ? (
                    metrics.map((metric, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-gray-50' : ''}>
                        <td className="p-3">{metric.date}</td>
                        <td className="p-3">{metric.campaign_id}</td>
                        <td className="p-3">{metric.clicks}</td>
                        <td className="p-3">{metric.impressions}</td>
                        <td className="p-3">{metric.conversions}</td>
                        {user?.role === 'admin' && (
                          <td className="p-3">
                            {/* Função utilitária para formatação segura */}
                            {formatCost(metric.cost_micros)}
                          </td>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={user?.role === 'admin' ? 6 : 5} className="p-3 text-center text-gray-500">
                        Nenhum dado encontrado.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-center items-center mt-6">
              <button
                onClick={() => setState({ ...state, page: state.page - 1 })}
                disabled={!pagination.previous}
                className="px-4 py-2 mr-2 text-blue-500 bg-white border border-gray-300 rounded-md disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Anterior
              </button>
              <span className="text-gray-600">
                Página {state.page} de {Math.ceil(pagination.count / 50) || 1}
              </span>
              <button
                onClick={() => setState({ ...state, page: state.page + 1 })}
                disabled={!pagination.next}
                className="px-4 py-2 ml-2 text-blue-500 bg-white border border-gray-300 rounded-md disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                Próxima
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MetricsReport;
