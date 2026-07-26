import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { LoadingScreen } from './components/layout/LoadingScreen';

const Planner = lazy(() => import('./pages/Planner').then((m) => ({ default: m.Planner })));
const Tasks = lazy(() => import('./pages/Tasks').then((m) => ({ default: m.Tasks })));
const Subjects = lazy(() => import('./pages/Subjects').then((m) => ({ default: m.Subjects })));
const Pomodoro = lazy(() => import('./pages/Pomodoro').then((m) => ({ default: m.Pomodoro })));
const Statistics = lazy(() => import('./pages/Statistics').then((m) => ({ default: m.Statistics })));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));

function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Suspense fallback={<LoadingScreen />}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/tarefas" element={<Tasks />} />
            <Route path="/materias" element={<Subjects />} />
            <Route path="/pomodoro" element={<Pomodoro />} />
            <Route path="/estatisticas" element={<Statistics />} />
            <Route path="/configuracoes" element={<Settings />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
