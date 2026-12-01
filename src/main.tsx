import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import { App } from './app/App';
import { crearDependencias, redirigirEnlaceViejo } from './app/composition';

const raiz = document.getElementById('root');
if (!raiz) throw new Error('Falta #root');

const contenedor = raiz;

// Un enlace viejo de la raiz ("#/materia/ingles") se redirige a la ruta de su grupo.
void redirigirEnlaceViejo().then((redirigido) => {
  if (redirigido) return;
  createRoot(contenedor).render(
    <StrictMode>
      <App deps={crearDependencias()} />
    </StrictMode>,
  );
});
