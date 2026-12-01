import type { Dependencias } from './providers/DependenciasProvider';
import { DependenciasProvider } from './providers/DependenciasProvider';
import { ProgresoProvider } from './providers/ProgresoProvider';
import { RachaProvider } from './providers/RachaProvider';
import { Router } from './router';
import { RutasApp } from './routes';
import { CabeceraApp } from './CabeceraApp';

export function App({ deps }: { deps: Dependencias }) {
  return (
    <DependenciasProvider deps={deps}>
      <ProgresoProvider repositorio={deps.progresoRepo} persistente={deps.persistente}>
        <RachaProvider repositorio={deps.rachaRepo}>
          <Router>
            <CabeceraApp />
            <RutasApp />
          </Router>
        </RachaProvider>
      </ProgresoProvider>
    </DependenciasProvider>
  );
}
