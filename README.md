Relatório de Performance de Métricas

Este projeto é o frontend de uma aplicação de relatório de métricas de performance, desenvolvido em React e TypeScript (TSX), utilizando Tailwind CSS para estilização e comunicação com um backend em Django/DRF.

A aplicação é dividida em duas partes principais: uma tela de login para autenticação e uma página de relatório que exibe dados paginados, filtráveis e ordenáveis.
🚀 Tecnologias Utilizadas

    Frontend: React (com Vite)

    Linguagem: TypeScript (TSX)

    Estilização: Tailwind CSS

    Roteamento: React Router DOM

    Comunicação API: fetch (utilizando um serviço dedicado para tipagem e reuso)

📁 Estrutura do Projeto

A lógica de comunicação com o backend está isolada na pasta api, e as telas principais estão em components.

src/
├── api/
│   └── apiService.ts       # Funções tipadas para comunicação com o backend
├── components/
│   ├── LoginPage.tsx       # Tela de login e autenticação
│   └── MetricsReport.tsx   # Painel principal com tabela, filtros e paginação
├── App.tsx                 # Configuração das rotas
└── main.tsx                # Ponto de entrada

⚙️ Configuração e Instalação
Pré-requisitos

Você precisa ter o Node.js e o npm (ou Yarn/pnpm) instalados. Além disso, seu backend Django deve estar rodando em http://127.0.0.1:8000.
1. Clonar o Repositório

git clone https://github.com/AlexJSMartins/front-end-api-metricas.git
cd front-end-api-metricas/projeto_monks
2. Instalar Dependências

npm install
# ou yarn install

3. Iniciar a Aplicação

A aplicação será iniciada e tipicamente rodará em http://localhost:5173.

npm run dev
# ou yarn dev

🔑 Rotas de Autenticação

O frontend está configurado para interagir com o backend Django nas seguintes rotas de API (definidas em src/api/apiService.ts):

Propósito
	

Rota Esperada (Backend)
	

Método
	

Observações

Login
	

http://127.0.0.1:8000/api/token
	

POST
	

Rota para obter access e refresh tokens (Simple JWT).

Usuário
	

http://127.0.0.1:8000/api/user/me/
	

GET
	

Rota para obter dados do usuário e seu role (admin ou user).

Métricas
	

http://127.0.0.1:8000/api/metrics-data/
	

GET
	

Rota principal para os dados da tabela (paginação, filtros, ordenação).

Nota sobre a URL: A constante API_BASE_URL no apiService.ts está definida como http://127.0.0.1:8000/api.
⚠️ Solução de Erros Comuns
Erro 404 na Rota /api/token

Se você tiver um erro 404 no login, verifique se seu urls.py no Django corresponde exatamente ao esperado:

# Django urls.py (exemplo)
urlpatterns = [
    # ...
    path('token', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    # ...
]

Erro de CORS

Se o navegador bloquear a requisição com um erro CORS (Cross-Origin), certifique-se de que a porta onde o React está rodando (http://localhost:5173) esteja listada em CORS_ALLOWED_ORIGINS no seu settings.py do Django.