// Google Analytics 4. Nada de Google se descarga hasta que el visitante acepta.
import { direccionLimpia } from "./direccion";
import { GA_ID, SITIO } from "./sitio";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...datos: unknown[]) => void;
    [desactivar: `ga-disable-${string}`]: boolean | undefined;
  }
}

let ultimaVista = "";

// Solo se mide la web publicada, no las pruebas en el computador ni las vistas previas
function enProduccion() {
  const dominio = new URL(SITIO).hostname;
  return window.location.hostname === dominio || window.location.hostname === `www.${dominio}`;
}

export function activar() {
  if (!GA_ID || !enProduccion()) return;
  window[`ga-disable-${GA_ID}`] = false;
  if (window.gtag) return;

  window.dataLayer = [];
  window.gtag = function () {
    // gtag.js exige el objeto "arguments", no una lista
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  // Con "set" y no dentro de "config": la etiqueta de la propiedad ignora los parámetros de "config"
  window.gtag("set", {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: direccionLimpia(window.location.href),
    page_referrer: direccionLimpia(document.referrer),
  });
  window.gtag("config", GA_ID); // al cargar, Google cuenta él mismo la primera vista

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.append(script);
}

// Si rechaza después de haber aceptado: se deja de enviar y se borran las cookies
export function desactivar() {
  if (!GA_ID) return;
  window[`ga-disable-${GA_ID}`] = true;
  ultimaVista = "";
  const dominio = window.location.hostname.replace(/^www\./, "");
  for (const cookie of document.cookie.split("; ")) {
    const nombre = cookie.split("=")[0];
    if (nombre !== "_ga" && !nombre.startsWith("_ga_")) continue;
    for (const d of ["", `; domain=.${dominio}`]) document.cookie = `${nombre}=; max-age=0; path=/${d}`;
  }
}

const activa = () => Boolean(window.gtag) && !window[`ga-disable-${GA_ID}`];

// Una vista por página al navegar dentro de la web (la primera la cuenta Google al cargar).
// Cambiar el filtro o la búsqueda no es otra vista
export function contarVista() {
  if (!activa()) return;
  const direccion = direccionLimpia(window.location.href);
  if (direccion === ultimaVista) return;
  const anterior = ultimaVista;
  ultimaVista = direccion;
  if (!anterior) return; // primera página: ya la contó Google
  window.gtag!("set", { page_location: direccion, page_referrer: anterior });
  window.gtag!("event", "page_view", { page_title: document.title });
}

export function registrar(evento: string, datos: Record<string, string | undefined>) {
  if (activa()) window.gtag!("event", evento, datos);
}
