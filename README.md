# StudyOS — Planner de Estudos Offline-First OpenSource!! :D

Painel pessoal de estudos: dashboard, planner semanal, tarefas, matérias, pomodoro,
estatísticas e metas. Tudo roda no navegador, sem login e sem backend — os dados ficam
salvos no IndexedDB do próprio dispositivo. Instalável como PWA e funciona offline
depois do primeiro carregamento.

## Stack

React + TypeScript + Vite + Tailwind CSS v4 + React Router + Recharts + Lucide + idb (IndexedDB) + vite-plugin-pwa.

## Rodando localmente

```bash
npm install
npm run dev
```

Abra http://localhost:5173.

## Build de produção

```bash
npm run build
npm run preview   # para testar o build localmente
```

O resultado fica em `dist/`, pronto para publicar em qualquer hospedagem estática
(GitHub Pages, Netlify, Vercel, etc).

## Estrutura

```
src/
├── components/         # Componentes reutilizáveis (ui, tasks, subjects, dashboard, layout)
├── pages/               # Dashboard, Planner, Tasks, Subjects, Pomodoro, Statistics, Settings
├── layouts/              # MainLayout (sidebar + header + nav mobile)
├── contexts/              # AppDataContext (dados), PomodoroContext (timer), ToastContext
├── services/database/      # Camada de acesso ao IndexedDB (CRUD por entidade)
├── utils/                    # Datas, streak, metas, IDs
├── types/                     # Tipos compartilhados
└── data/seed.ts                # Dados de exemplo na primeira abertura
```

## Backup

Em Configurações é possível exportar todos os dados em `studyos-backup.json` e
importá-los de volta (com confirmação, já que a importação substitui os dados atuais).
Também é possível apagar todos os dados do dispositivo.

## PWA

O app usa `vite-plugin-pwa` (Workbox) para gerar o service worker e o manifest
automaticamente no build. Para testar a instalação e o funcionamento offline, use
`npm run build && npm run preview` (o service worker não é ativado no `npm run dev`).
