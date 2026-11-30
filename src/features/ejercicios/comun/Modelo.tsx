import type { ReactNode } from 'react';
import estilos from './comun.module.css';

/** Bloque con la respuesta modelo de un ejercicio de autoevaluacion. Se anuncia al aparecer. */
export function Modelo({
  titulo = 'Respuesta modelo',
  children,
}: {
  titulo?: string;
  children: ReactNode;
}) {
  return (
    <div className={estilos.modelo} role="status" aria-live="polite">
      <p className={estilos.titulo}>{titulo}</p>
      {children}
    </div>
  );
}

export function textoAutoevaluacion(): string {
  return 'Compará con tu respuesta y marcá abajo si te la sabías.';
}
