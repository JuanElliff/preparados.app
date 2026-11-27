import type { ReactElement } from "react";
import { SECCIONES, type SeccionId } from "./rutas";

/**
 * Íconos lineales simples, un trazo con currentColor: toman el color activo/inactivo de la
 * pestaña solos, sin variantes propias. El de Camino es el mismo dibujo que una bifurcación
 * del camino (un nodo que se abre en dos), para que se reconozca la sección de un vistazo.
 */
const ICONOS: Record<SeccionId, () => ReactElement> = {
  inicio: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M4 11.5 12 4l8 7.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 10v9h12v-9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  camino: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M11 8 7 16M13 8l4 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="6" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="6" cy="18" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="18" r="2.2" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  inventario: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M4 8 7 4h10l3 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="4" y="8" width="16" height="12" rx="1" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M4 8h16" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  aprende: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path
        d="M12 6c-1.8-1.3-4.2-2-7-2v13c2.8 0 5.2.7 7 2 1.8-1.3 4.2-2 7-2V4c-2.8 0-5.2.7-7 2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M12 6v13" stroke="currentColor" strokeWidth="2" />
    </svg>
  ),
  perfil: () => (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <circle cx="12" cy="8" r="3.2" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M5 20c1.2-4 4-6 7-6s5.8 2 7 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
};

export function NavegacionInferior({ activa }: { activa: SeccionId | null }) {
  return (
    <nav className="navegacion" aria-label="Secciones">
      {SECCIONES.map((s) => {
        const Icono = ICONOS[s.id];
        return (
          <a key={s.id} href={`#${s.ruta}`} className="tab" aria-current={s.id === activa ? "page" : undefined}>
            <span className="tab__indicador" aria-hidden="true" />
            <Icono />
            <span className="tab__rotulo">{s.titulo}</span>
          </a>
        );
      })}
    </nav>
  );
}
