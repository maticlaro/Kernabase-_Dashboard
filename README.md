# Kernabase Dashboard

Dashboard de analytics construido con React, TypeScript, Tremor y Tailwind CSS. Lee datos de `metrics.json` y los presenta en gráficos interactivos y una tabla paginada.

## Stack

- **React 19** + **TypeScript**
- **Vite** (bundler)
- **Tremor v3** (componentes de UI: Card, AreaChart, BarChart, LineChart, Table, Select, BadgeDelta)
- **Tailwind CSS v3** + `@tailwindcss/forms`
- **date-fns** (manejo de fechas)
- **lucide-react** (iconos)

## Estructura

```
dashboard-app/
├── public/
│   └── metrics.json          # Datos fuente
├── src/
│   ├── components/
│   │   ├── KpiCard.tsx        # Tarjeta KPI con delta
│   │   ├── TrafficChart.tsx   # Gráfico de área (tráfico + leads)
│   │   ├── DealsChart.tsx     # Gráfico de barras apilado (deals)
│   │   ├── LeadsFunnel.tsx    # Funnel de leads
│   │   ├── PerformanceChart.tsx # Línea de métricas de rendimiento
│   │   ├── SupportChart.tsx   # Tickets de soporte
│   │   ├── StaleDealsChart.tsx # Deals obsoletos
│   │   ├── DataTable.tsx      # Tabla paginada con todos los datos diarios
│   │   ├── DateRangeFilter.tsx # Selector de rango de fechas
│   │   └── DatasetSelector.tsx # Selector de dataset
│   ├── hooks/
│   │   └── useMetrics.ts      # Hook para carga y procesamiento de datos
│   ├── lib/
│   │   ├── types.ts           # Definiciones TypeScript
│   │   └── database.ts        # Capa de datos en memoria
│   ├── App.tsx                # Componente principal
│   ├── main.tsx               # Entry point
│   └── index.css              # Estilos Tailwind
├── tailwind.config.js
├── postcss.config.js
└── package.json
```

## Métricas del Dashboard

| Métrica | Unidad | Dirección |
|---------|--------|-----------|
| Traffic | visits | higher_is_better |
| Leads Created | leads | higher_is_better |
| Leads Qualified | leads | higher_is_better |
| Deals Created | deals | higher_is_better |
| Deals Won | deals | higher_is_better |
| Deals Lost | deals | lower_is_better |
| Avg Response Time | min | lower_is_better |
| Avg Deal Cycle | days | lower_is_better |
| Stale Deals | deals | lower_is_better |
| Support Tickets | tickets | lower_is_better |
| Avg Resolution | hours | lower_is_better |

## Funcionalidades

- **KPIs con delta**: 8 tarjetas con valor actual, comparación vs periodo anterior y badge de tendencia
- **Gráficos interactivos**: Área (traffic/leads), barras apiladas (deals), líneas (rendimiento), funnel
- **Filtro de fechas**: Rangos predefinidos (7, 30, 90, 180, 365 días, todo)
- **Selector de dataset**: Cambio dinámico entre datasets disponibles
- **Tabla paginada**: 15 filas por página con badges para deals ganados/perdidos
- **Base de datos en memoria**: Carga de `metrics.json` con cache, agregación automática

## Instalación

```bash
cd dashboard-app
npm install
```

> Nota: Si npm presenta errores de permisos en la cache, ejecutar primero:
> ```bash
> npm_config_cache=/tmp/npm-cache npm install
> ```

## Desarrollo

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en el navegador.

## Build

```bash
npm run build
```

Genera los archivos estáticos en `dist/`.

## Preview (producción local)

```bash
npm run preview
```

Sirve los archivos de `dist/` en [http://localhost:4173](http://localhost:4173).

## Deploy

### Opción 1: Vercel / Netlify

1. Subir el repositorio a GitHub
2. Conectar el repositorio en Vercel o Netlify
3. Configurar:
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
4. Deploy automático en cada push

### Opción 2: Docker

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install --legacy-peer-deps
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
docker build -t dashboard .
docker run -p 8080:80 dashboard
```

### Opción 3: Servidor estático

Copiar `dist/` a cualquier servidor web (Apache, Nginx, etc.) o usar:

```bash
npx serve dist
```

## Datos

El archivo `public/metrics.json` contiene datos de ejemplo con 365 días de métricas de ventas, marketing y soporte. Para usar datos propios, reemplazar este archivo manteniendo la misma estructura.
