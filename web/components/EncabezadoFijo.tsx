"use client";

// Acompaña al bajar, con efecto de vidrio. En celular se esconde al bajar y vuelve al subir.
// Cambia un atributo directamente, para no redibujar en cada desplazamiento.
import { useEffect, useRef, type ReactNode } from "react";
import { alDesplazar, type Estado } from "@/lib/encabezado";

export default function EncabezadoFijo({ children }: { children: ReactNode }) {
  const caja = useRef<HTMLElement>(null);

  useEffect(() => {
    const encabezado = caja.current!;
    const raiz = document.documentElement;
    let estado: Estado = { escondido: false, ancla: window.scrollY };
    // id al que se salta desde un enlace del menú, mientras no se sepa dónde quedó
    let salto = "";
    let cancelar = () => {}; // del desplazamiento que está por hacerse
    const celular = window.matchMedia("(max-width: 599px)"); // igual que en globals.css

    const aplicar = (nuevo: Estado) => {
      estado = nuevo;
      encabezado.toggleAttribute("data-escondido", nuevo.escondido);
    };

    // Fuera del inicio el fondo pasa a ser de vidrio (ver globals.css)
    const marcarDesplazado = () => encabezado.toggleAttribute("data-desplazado", window.scrollY > 0);

    function alMover() {
      marcarDesplazado();
      // En iOS el rebote se pasa de los bordes: sin recortarlo parecería que se sube
      const y = Math.min(Math.max(window.scrollY, 0), raiz.scrollHeight - raiz.clientHeight);
      const retener =
        encabezado.querySelector(":focus-visible") !== null || Boolean(encabezado.querySelector("input")?.value);
      aplicar(alDesplazar(estado, y, encabezado.offsetHeight, retener));
      if (estado.escondido && salto && celular.matches) acercar();
    }

    // El salto dejó libre el alto del encabezado, pero este se escondió: se sube el destino casi al borde.
    // Ocurre en el mismo cuadro que el salto, así que se ve como un solo movimiento
    function acercar() {
      const destino = document.getElementById(salto);
      const margen = parseFloat(getComputedStyle(raiz).scrollPaddingTop);
      if (!destino || Math.abs(destino.getBoundingClientRect().top - margen) > 2) return;
      salto = "";
      window.scrollBy(0, destino.getBoundingClientRect().top - 8);
    }

    function alPulsar(e: MouseEvent) {
      const enlace = (e.target as Element).closest("a");
      salto = enlace?.hash.slice(1) ?? "";
      // En la misma página, Next no desplaza si la dirección ya tiene el ancla o si había un filtro
      const abreAparte = e.ctrlKey || e.metaKey || e.shiftKey;
      const destino = salto ? document.getElementById(salto) : null;
      if (!destino || abreAparte || enlace!.pathname !== window.location.pathname) return;
      if (enlace!.href === window.location.href) destino.scrollIntoView();
      else if (window.location.search) irCuandoCambie(destino);
    }

    // Quitar el filtro alarga la lista un momento después: antes la página puede ser muy corta para llegar
    function irCuandoCambie(destino: HTMLElement) {
      const contenido = document.getElementById("contenido")!;
      const altoAntes = contenido.offsetHeight;
      const ir = () => {
        cancelar();
        destino.scrollIntoView();
      };
      const mirar = new ResizeObserver(() => contenido.offsetHeight !== altoAntes && ir());
      const espera = setTimeout(ir, 600); // si el filtro no cambiaba el alto
      cancelar = () => {
        mirar.disconnect();
        clearTimeout(espera);
      };
      mirar.observe(contenido);
    }
    // Si el visitante desplaza por su cuenta, ya no hay salto que ajustar
    const olvidar = () => {
      salto = "";
      cancelar();
    };
    const gestos = ["touchstart", "wheel", "keydown"] as const;

    // Si el foco entra mientras está escondido, vuelve
    const alEnfocar = () => aplicar({ escondido: false, ancla: window.scrollY });

    // Su alto cambia con el ancho de la pantalla; lo usa scroll-padding en el CSS
    const medir = new ResizeObserver(() => raiz.style.setProperty("--alto-encabezado", `${encabezado.offsetHeight}px`));
    medir.observe(encabezado);
    marcarDesplazado(); // al recargar a media página no hay evento de desplazamiento
    window.addEventListener("scroll", alMover, { passive: true });
    encabezado.addEventListener("focusin", alEnfocar);
    encabezado.addEventListener("click", alPulsar);
    // Los toques en el propio encabezado llegan antes que su clic: no lo anulan
    for (const gesto of gestos) window.addEventListener(gesto, olvidar, { passive: true });
    return () => {
      medir.disconnect();
      cancelar();
      window.removeEventListener("scroll", alMover);
      encabezado.removeEventListener("focusin", alEnfocar);
      encabezado.removeEventListener("click", alPulsar);
      for (const gesto of gestos) window.removeEventListener(gesto, olvidar);
    };
  }, []);

  return (
    <header className="encabezado" ref={caja}>
      {children}
    </header>
  );
}
