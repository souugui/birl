import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { BirlStoreProvider } from '../lib/store';
import { PreviewHubPage } from './PreviewHubPage';
import { AdminPage } from '../features/admin/AdminPage';
import { AthleteHomePage } from '../features/workout/AthleteHomePage';
import { ActiveWorkoutPage } from '../features/workout/ActiveWorkoutPage';
import { WorkoutSummaryPage } from '../features/workout/WorkoutSummaryPage';
import { AthleteHistoryPage } from '../features/history/AthleteHistoryPage';

function RouteTitleUpdater() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isMotherApp = pathname.startsWith('/mae');
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const touchIcon = document.querySelector<HTMLLinkElement>(
      'link[rel="apple-touch-icon"]',
    );
    let manifestLink = document.querySelector<HTMLLinkElement>(
      'link[rel="manifest"]',
    );
    const assetBase = import.meta.env.BASE_URL;
    if (!manifestLink) {
      manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      document.head.appendChild(manifestLink);
    }
    manifestLink.href = `${assetBase}manifests/${isMotherApp ? 'mae' : 'pai'}.webmanifest`;
    if (favicon) {
      favicon.href = `${assetBase}icons/cane-${isMotherApp ? 'mae' : 'pai'}.svg`;
    }
    if (touchIcon) {
      touchIcon.href = isMotherApp
        ? `${assetBase}icons/cane-mae-192.png`
        : `${assetBase}icons/cane-pai-192.png`;
    }

    if (pathname.startsWith('/pai')) {
      document.title = 'Treino do Pai | Birl';
    } else if (pathname.startsWith('/mae')) {
      document.title = 'Treino da Mãe | Birl';
    } else if (pathname.startsWith('/admin')) {
      document.title = 'Painel Admin | Birl';
    } else {
      document.title = 'Birl — Central de Teste Local';
    }
  }, [pathname]);

  return null;
}

export function App() {
  return (
    <BirlStoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <RouteTitleUpdater />
        <Routes>
          <Route path="/" element={<PreviewHubPage />} />
          <Route path="/admin" element={<AdminPage />} />

          {/* App do Pai */}
          <Route path="/pai" element={<AthleteHomePage athleteId="pai" />} />
          <Route path="/pai.html" element={<Navigate to="/pai" replace />} />
          <Route
            path="/pai/treino/:sessionId"
            element={<ActiveWorkoutPage athleteId="pai" />}
          />
          <Route
            path="/pai/concluido/:sessionId"
            element={<WorkoutSummaryPage athleteId="pai" />}
          />
          <Route
            path="/pai/historico"
            element={<AthleteHistoryPage athleteId="pai" />}
          />

          {/* App da Mãe */}
          <Route path="/mae" element={<AthleteHomePage athleteId="mae" />} />
          <Route path="/mae.html" element={<Navigate to="/mae" replace />} />
          <Route
            path="/mae/treino/:sessionId"
            element={<ActiveWorkoutPage athleteId="mae" />}
          />
          <Route
            path="/mae/concluido/:sessionId"
            element={<WorkoutSummaryPage athleteId="mae" />}
          />
          <Route
            path="/mae/historico"
            element={<AthleteHistoryPage athleteId="mae" />}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </BirlStoreProvider>
  );
}
