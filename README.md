# Dashboard Web — ACOLHE Foz (React + Vite)

BI e gestão para SEAS / Centro POP. Consome a API NestJS. Tema dark/blue do handoff.

## Rodar

```bash
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
                         # VITE_CARTO_KEY opcional (vazio = OSM escurecido)
npm install
npm run dev              # http://localhost:5173
```

Login de demonstração: `gestao@foz.pr.gov.br` / `acolhe123`.

## Páginas

| Rota | Tela | Conteúdo |
|---|---|---|
| `/painel` | KPIs & BI (09) | cards, série temporal, gênero, violações, faixa etária, nacionalidade |
| `/mapa-de-calor` | Mapa de calor (07) | Leaflet + leaflet.heat sobre coordenadas das abordagens |
| `/viaturas` | Atividade de campo (06) | mapa das abordagens do dia por equipe |
| `/casas` | Ocupação (10) | ocupação por casa, alerta de capacidade crítica |
| `/parceiros` | Empresas parceiras (08) | tabela + cadastro de empresa |
| `/pessoas` | Pessoas | busca e listagem |
| `/abordagens` | Abordagens | listagem com filtros |
| `/admin` | Admin (ADMIN) | gestão de usuários |

## Stack

React 18 · Vite · React Router · TanStack Query · Axios (refresh automático) ·
Recharts · Leaflet / react-leaflet / leaflet.heat.
