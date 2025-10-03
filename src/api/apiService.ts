
//Tipos de dados
export interface User {
  id: number;
  email: string;
  role: 'admin' | 'user';
}

export interface Metric {
  date: string;
  campaign_id: string;
  clicks: number;
  impressions: number;
  conversions: number;
  cost_micros: number;
}

export interface MetricsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Metric[];
}

export interface TokenResponse {
  access: string;
  refresh: string;
}

//URL base da API (mantida a porta 8000 local)
const API_BASE_URL = 'http://127.0.0.1:8000/api';

/**
 * Função de login para obter tokens.
 * Rota para usar 'token', correspondendo ao Django urls.py. */
export const login = async (email: string, password: string): Promise<TokenResponse> => {
  const response = await fetch(`${API_BASE_URL}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  // Se o status for 400, 401, etc., lança erro
  if (!response.ok) {
    // Tenta ler a mensagem de erro do backend, se disponível
    const errorData = await response.json().catch(() => ({ detail: 'Credenciais inválidas' }));
    throw new Error(errorData.detail || 'Falha no login');
  }

  return response.json();
};

//Busca os dados do usuário autenticado.

export const getAuthenticatedUser = async (accessToken: string): Promise<User> => {
  const response = await fetch(`${API_BASE_URL}/user/me/`, {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${accessToken}` },
  });
  if (response.status === 401) {
    throw new Error('Token inválido ou expirado');
  }
  if (!response.ok) {
    throw new Error('Falha ao buscar dados do usuário');
  }

  return response.json();
};
//Busca os dados de métricas com paginação, ordenação e filtros de data
export const getMetricsData = async (
  accessToken: string,
  page: number,
  ordering: string,
  startDate: string,
  endDate: string
): Promise<MetricsResponse> => {
  const params = new URLSearchParams({
    page: page.toString(),
    ordering,
  });

  if (startDate) params.append('date__gte', startDate);
  if (endDate) params.append('date__lte', endDate);

  const response = await fetch(`${API_BASE_URL}/metrics-data/?${params.toString()}`, {
    headers: { 'Authorization': `Bearer ${accessToken}` }
  });

  if (response.status === 401) {
    throw new Error('Token expirado ou inválido');
  }
  if (!response.ok) {
    throw new Error('Falha ao buscar dados');
  }

  return response.json();
};
