import { APP_NAME } from "@/lib/app";

export default function CostosPage() {
  return (
    <div className="w-full max-w-3xl">
      <h1 className="text-2xl font-semibold">Costos y collares GPS</h1>
      <p className="mt-2 text-ink-secondary">
        {APP_NAME} es gratuito para el ciudadano. La Alcaldía Coyoacán absorbe la operación de la
        app. En esta primera versión no se vincula un collar GPS real.
      </p>
      <section className="card p-4 mt-4">
        <h2 className="font-semibold">Por qué no hay GPS de collar todavía</h2>
        <p className="text-sm mt-2">
          Tractive, AirTag, SmartTag y la mayoría de kits de tienda viven en la app del fabricante y
          no ofrecen una API abierta para {APP_NAME}. Un rastreo confiable requiere GPS 4G, datos y
          un proveedor que entregue ubicaciones al sistema municipal.
        </p>
      </section>
      <section className="card p-4 mt-4">
        <h2 className="font-semibold">Referencia de mercado</h2>
        <ul className="text-sm mt-2 space-y-1">
          <li>Tractive DOG 6: ~$1,497 MXN + suscripción anual.</li>
          <li>JIMIIOT AL600L: ~$1,747–$1,791 MXN, app propia, sin integración a terceros.</li>
          <li>Mayoreo 4G: ~$24–$31 USD por pieza, más chip y plataforma.</li>
          <li>AirTag: $599 MXN, sin API para {APP_NAME}.</li>
        </ul>
      </section>
      <section className="card p-4 mt-4">
        <h2 className="font-semibold">Qué sí funciona ahora</h2>
        <p className="text-sm mt-2">
          Si una mascota se pierde, el dueño publica una alerta con el punto georreferenciado. Los
          demás dueños pueden enviar fotos de avistamientos. El seguimiento solo lo ve quien reportó
          la pérdida y la alcaldía.
        </p>
      </section>
    </div>
  );
}
