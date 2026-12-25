// Guarda un filtro en la dirección (?tienda=Epic&q=memo) sin recargar la página
export function cambiarParametro(clave: "tienda" | "q", valor: string) {
  const parametros = new URLSearchParams(window.location.search);
  if (valor) parametros.set(clave, valor);
  else parametros.delete(clave);
  const consulta = parametros.toString();
  window.history.replaceState(null, "", consulta ? `?${consulta}` : window.location.pathname);
}
