// Lo que se le cuenta a Google de una dirección: sin lo buscado (?q=) ni otros datos.
// Solo se conservan las marcas de campaña, para saber de dónde llegó la visita.
const PERMITIDOS = ["utm_source", "utm_medium", "utm_campaign"];

export function direccionLimpia(direccion: string): string {
  if (!direccion) return "";
  const url = new URL(direccion);
  const consulta = new URLSearchParams();
  for (const clave of PERMITIDOS) {
    const valor = url.searchParams.get(clave);
    if (valor) consulta.set(clave, valor);
  }
  const texto = consulta.toString();
  return `${url.origin}${url.pathname}${texto ? `?${texto}` : ""}`;
}
