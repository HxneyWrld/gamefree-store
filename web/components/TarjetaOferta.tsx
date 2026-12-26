import type { Oferta } from "@/lib/ofertas";

const precio = new Intl.NumberFormat("es-CO", { style: "currency", currency: "USD" });

export default function TarjetaOferta({ oferta }: { oferta: Oferta }) {
  return (
    <article className="tarjeta">
      <a
        href={oferta.enlace}
        target="_blank"
        rel="noopener"
        data-evento="ir_a_la_oferta"
        data-juego={oferta.titulo}
        data-tienda={oferta.tienda}
      >
        {oferta.url_imagen ? (
          // Vienen de varios servidores y ya son pequeñas: no pasan por el optimizador de Next
          // eslint-disable-next-line @next/next/no-img-element
          <img className="portada portada-oferta" src={oferta.url_imagen} alt="" width={231} height={87} loading="lazy" />
        ) : (
          <div className="portada portada-oferta sin-portada" aria-hidden="true">
            {oferta.titulo}
          </div>
        )}
        <h3 title={oferta.titulo}>{oferta.titulo}</h3>
        <p>
          {oferta.tienda} · −{oferta.descuento} %
        </p>
        <p className="precios">
          <strong>{precio.format(oferta.precio)}</strong>
          <s>
            <span className="solo-lector">Antes </span>
            {precio.format(oferta.precio_normal)}
          </s>
        </p>
      </a>
    </article>
  );
}
