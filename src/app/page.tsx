"use client";

import Image from "next/image";
import { useEffect, useState, type FormEvent } from "react";
import { MedidorEspirituNavideno } from "@/components/MedidorEspirituNavideno";
import { SeparadorLucesNavidad } from "@/components/SeparadorLucesNavidad";
import { SUGERENCIAS_RAPIDAS } from "@/lib/constants";
import {
  MAX_CARTA_LENGTH,
  type CartaReciente,
  type CartaRecord,
  type RespuestaSanta,
} from "@/lib/santa";

type TabKey = "postal" | "recientes";

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [tabActiva, setTabActiva] = useState<TabKey>("postal");
  const [enviando, setEnviando] = useState(false);
  const [cargandoRecientes, setCargandoRecientes] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [postalActual, setPostalActual] = useState<CartaReciente | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaReciente[]>([]);

  useEffect(() => {
    let activo = true;

    async function cargarInicial() {
      try {
        const res = await fetch("/api/cartas", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { cartas?: CartaReciente[] };
        if (activo && Array.isArray(data.cartas)) {
          setCartasRecientes(data.cartas);
        }
      } catch {
        // Silencioso en carga inicial para no bloquear el formulario
      } finally {
        if (activo) {
          setCargandoRecientes(false);
        }
      }
    }

    void cargarInicial();
    return () => {
      activo = false;
    };
  }, []);

  function aplicarSugerencia(texto: string) {
    setError(null);
    setCarta((actual) => {
      const limpio = actual.trim();
      if (!limpio) {
        return texto.slice(0, MAX_CARTA_LENGTH);
      }
      const combinado = `${limpio} ${texto}`;
      return combinado.slice(0, MAX_CARTA_LENGTH);
    });
  }

  async function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio) {
      setError("Por favor escribe tu nombre antes de enviar la carta.");
      return;
    }
    if (!ciudadLimpia) {
      setError("Por favor escribe tu ciudad para que el trineo sepa dónde encontrarte.");
      return;
    }
    if (!cartaLimpia) {
      setError("Tu carta está vacía. Cuéntale a Santa qué deseas esta Navidad.");
      return;
    }
    if (cartaLimpia.length > MAX_CARTA_LENGTH) {
      setError(`Tu carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`);
      return;
    }

    setEnviando(true);
    setTabActiva("postal");

    try {
      const response = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const payload = (await response.json()) as {
        carta?: CartaRecord;
        respuesta?: RespuestaSanta;
        error?: string;
      };

      if (!response.ok || (!payload.carta && !payload.respuesta)) {
        setError(payload.error ?? "Ocurrió un problema al enviar tu carta al Polo Norte.");
        return;
      }

      const nuevaPostal: CartaReciente = payload.carta
        ? {
          id: payload.carta.id,
          nombre: payload.carta.nombre,
          ciudad: payload.carta.ciudad,
          respuesta: payload.carta.respuesta,
          createdAt: payload.carta.creadaEn,
          carta: payload.carta.carta,
        }
        : {
          id: crypto.randomUUID(),
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          respuesta: payload.respuesta!,
          createdAt: new Date().toISOString(),
          carta: cartaLimpia,
        };

      setPostalActual(nuevaPostal);
      setCartasRecientes((previas) =>
        [nuevaPostal, ...previas.filter((item) => item.id !== nuevaPostal.id)].slice(0, 20),
      );
      setCarta("");
    } catch {
      setError("No pudimos conectar con el Polo Norte. Intenta de nuevo en unos segundos.");
    } finally {
      setEnviando(false);
    }
  }

  function seleccionarCartaReciente(item: CartaReciente) {
    setPostalActual(item);
    setTabActiva("postal");
  }

  const caracteresRestantes = MAX_CARTA_LENGTH - carta.length;

  return (
    <div className="flex-1 flex flex-col">
      {/* Encabezado festivo */}
      <header className="border-b border-[#e5d6c3] bg-[#fffaf2]/90 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#163a2b] shadow-sm ring-2 ring-[#d4a351]/60"
            >
              <Image
                src="/images/sobre-navideno.svg"
                alt=""
                width={36}
                height={36}
                className="h-9 w-9"
              />
            </span>
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-[#163a2b]">
                Buzón de Santa
              </h1>
              <p className="text-sm text-[#5c4b40]">
                Servicio Postal Mágico del Polo Norte
              </p>
            </div>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto rounded-full border border-[#d4a351]/60 bg-[#fdf3df] px-3.5 py-1.5 text-xs font-semibold text-[#7a4f11]">
            <span className="h-2 w-2 rounded-full bg-[#1b6b46]" aria-hidden="true" />
            Elfos Trabajando
          </div>
        </div>
      </header>

      {/* Separador festivo de luces navideñas */}
      <SeparadorLucesNavidad />

      {/* Contenido principal en dos paneles */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="lg:col-span-5 rounded-2xl border border-[#e2d1bc] bg-[#fffdf9] p-5 sm:p-7 shadow-[0_10px_30px_-15px_rgba(36,28,24,0.18)]"
          >
            <div className="mb-5">
              <h2
                id="titulo-formulario"
                className="font-serif text-2xl font-bold text-[#163a2b]"
              >
                Tu carta para Santa
              </h2>
              <p className="mt-1 text-sm text-[#5c4b40]">
                Completa tus datos y envía tus deseos navideños directo al trineo.
              </p>
            </div>

            <form onSubmit={manejarEnvio} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-sm font-semibold text-[#2b211b] mb-1.5"
                >
                  Tu nombre
                </label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  required
                  maxLength={80}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Sofía, Mateo, Familia García"
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#d6c3ac] bg-white px-3.5 py-2.5 text-sm text-[#241c18] placeholder:text-[#8f7b6d] shadow-xs transition focus:border-[#163a2b] focus:outline-none focus:ring-2 focus:ring-[#163a2b]/20 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="ciudad"
                  className="block text-sm font-semibold text-[#2b211b] mb-1.5"
                >
                  Tu ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  required
                  maxLength={80}
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej. Ciudad de México, Monterrey, Madrid"
                  disabled={enviando}
                  className="w-full rounded-xl border border-[#d6c3ac] bg-white px-3.5 py-2.5 text-sm text-[#241c18] placeholder:text-[#8f7b6d] shadow-xs transition focus:border-[#163a2b] focus:outline-none focus:ring-2 focus:ring-[#163a2b]/20 disabled:opacity-60"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#2b211b]"
                  >
                    Tu carta para Santa
                  </label>
                  <span
                    className={`text-xs font-medium ${caracteresRestantes < 50 ? "text-[#9e1f28]" : "text-[#6b594d]"
                      }`}
                  >
                    {carta.length}/{MAX_CARTA_LENGTH}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  rows={5}
                  required
                  maxLength={MAX_CARTA_LENGTH}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Santa, este año me gustaría compartir contigo..."
                  disabled={enviando}
                  className="w-full resize-y rounded-xl border border-[#d6c3ac] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#241c18] placeholder:text-[#8f7b6d] shadow-xs transition focus:border-[#163a2b] focus:outline-none focus:ring-2 focus:ring-[#163a2b]/20 disabled:opacity-60"
                />
              </div>

              {/* Chips de sugerencias rápidas */}
              <div>
                <p className="text-xs font-semibold text-[#5c4b40] mb-2">
                  Sugerencias para iniciar tu carta:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGERENCIAS_RAPIDAS.map((sugerencia, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={enviando}
                      onClick={() => aplicarSugerencia(sugerencia)}
                      className="rounded-full border border-[#dcc8ae] bg-[#f8efe2] px-3 py-1.5 text-left text-xs font-medium text-[#4a392e] transition hover:border-[#9e1f28]/50 hover:bg-[#f4e4cf] hover:text-[#9e1f28] focus:outline-none focus:ring-2 focus:ring-[#9e1f28]/30 disabled:opacity-50 cursor-pointer"
                    >
                      + {sugerencia.slice(0, 38)}...
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#9e1f28]/30 bg-[#fdf0f1] px-4 py-3 text-sm font-medium text-[#8a1820]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="w-full rounded-xl bg-[#9e1f28] px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#841820] focus:outline-none focus:ring-2 focus:ring-[#9e1f28] focus:ring-offset-2 focus:ring-offset-[#fffdf9] disabled:cursor-not-allowed disabled:opacity-65 cursor-pointer"
              >
                {enviando ? "Enviando al Polo Norte..." : "Enviar carta al Polo Norte"}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-labelledby="titulo-buzon"
            className="lg:col-span-7 rounded-2xl border border-[#e2d1bc] bg-[#fffdf9] p-5 sm:p-7 shadow-[0_10px_30px_-15px_rgba(36,28,24,0.18)]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#eadccb] pb-4 mb-6">
              <div>
                <h2
                  id="titulo-buzon"
                  className="font-serif text-2xl font-bold text-[#163a2b]"
                >
                  Correspondencia del Polo Norte
                </h2>
              </div>

              {/* Pestañas */}
              <div
                role="tablist"
                aria-label="Vistas del buzón navideño"
                className="inline-flex rounded-xl bg-[#f3e9db] p-1 self-start sm:self-auto"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "postal"}
                  onClick={() => setTabActiva("postal")}
                  className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${tabActiva === "postal"
                    ? "bg-[#163a2b] text-white shadow-xs"
                    : "text-[#4c3c31] hover:text-[#163a2b]"
                    }`}
                >
                  Postal de Santa
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={tabActiva === "recientes"}
                  onClick={() => setTabActiva("recientes")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${tabActiva === "recientes"
                    ? "bg-[#163a2b] text-white shadow-xs"
                    : "text-[#4c3c31] hover:text-[#163a2b]"
                    }`}
                >
                  Cartas recientes
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${tabActiva === "recientes"
                      ? "bg-white/20 text-white"
                      : "bg-[#e3d2bc] text-[#3d2f26]"
                      }`}
                  >
                    {cartasRecientes.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Contenido de la pestaña Postal de Santa */}
            {tabActiva === "postal" && (
              <div>
                {enviando ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d4a351] bg-[#fdf8ef] px-6 py-16 text-center"
                  >
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#163a2b]/10 ring-2 ring-[#d4a351]/40 animate-bounce"
                    >
                      <Image
                        src="/images/elfo-cartas.svg"
                        alt=""
                        width={64}
                        height={64}
                        className="h-16 w-16"
                      />
                    </div>
                    <p className="font-serif text-xl font-bold text-[#163a2b]">
                      Los elfos están entregando tu carta...
                    </p>
                    <p className="mt-2 max-w-md text-sm text-[#5c4b40]">
                      Rodolfo está iluminando el camino hacia el escritorio de Santa para preparar tu postal de respuesta.
                    </p>
                  </div>
                ) : postalActual ? (
                  <article className="postcard-airmail-border rounded-2xl p-2 shadow-md">
                    <div className="rounded-xl bg-[#fffcf5] p-5 sm:p-7 border border-[#e7d8c3]">
                      {/* Cabecera de la postal */}
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#d8c4aa] pb-4 mb-5">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-widest text-[#9e1f28]">
                            {postalActual.respuesta.sello}
                          </p>
                          <p className="mt-1 text-xs text-[#6b594d]">
                            Emitida el {postalActual.respuesta.fecha}
                          </p>
                        </div>

                        {/* Estampilla navideña */}
                        <div className="flex items-center gap-2 rounded-lg border-2 border-[#9e1f28]/50 bg-[#fdf3df] px-3 py-2 text-right">
                          <span aria-hidden="true" className="text-xl">
                            🎄
                          </span>
                          <div className="leading-tight">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#9e1f28]">
                              Destino
                            </p>
                            <p className="text-xs font-bold text-[#163a2b]">
                              {postalActual.ciudad}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Cuerpo de la postal */}
                      <div className="space-y-4 text-[#241c18]">
                        <h3 className="font-cursive text-2xl sm:text-3xl font-bold text-[#9e1f28]">
                          {postalActual.respuesta.saludo}
                        </h3>
                        <p className="font-cursive text-lg sm:text-xl leading-relaxed text-[#332721]">
                          {postalActual.respuesta.cuerpo}
                        </p>
                        <p className="font-cursive text-lg sm:text-xl text-[#4d3c32]">
                          {postalActual.respuesta.despedida}
                        </p>
                        <div className="pt-2 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-t border-[#efe3d2]">
                          <p className="font-cursive text-2xl font-bold text-[#163a2b]">
                            {postalActual.respuesta.firma}
                          </p>
                          <span className="text-xs font-medium text-[#6b594d]">
                            Para: {postalActual.nombre} ({postalActual.ciudad})
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#dcc9b0] bg-[#fcf7ee] px-6 py-14 text-center">
                    <span aria-hidden="true" className="text-4xl mb-3">
                      📬
                    </span>
                    <h3 className="font-serif text-xl font-bold text-[#163a2b]">
                      Tu buzón está esperando una carta
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-[#5c4b40]">
                      Llena el formulario de la izquierda y presiona{" "}
                      <strong className="text-[#9e1f28]">Enviar carta al Polo Norte</strong>{" "}
                      para recibir aquí tu postal personalizada de Santa Claus.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Contenido de la pestaña Cartas recientes */}
            {tabActiva === "recientes" && (
              <div>
                {cargandoRecientes ? (
                  <p className="py-10 text-center text-sm text-[#5c4b40]">
                    Revisando el buzón de cartas recientes...
                  </p>
                ) : cartasRecientes.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-[#dcc9b0] bg-[#fcf7ee] px-6 py-12 text-center">
                    <p className="font-serif text-lg font-bold text-[#163a2b]">
                      Aún no hay cartas en el buzón
                    </p>
                    <p className="mt-1.5 text-sm text-[#5c4b40]">
                      ¡Sé la primera persona en escribirle a Santa hoy!
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-[32rem] space-y-3 overflow-y-auto pr-2">
                    {cartasRecientes.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-[#e5d5c0] bg-[#fcf7ef] p-4 transition hover:border-[#c98a2c]"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <div>
                            <p className="flex items-center gap-1.5 text-sm font-bold text-[#163a2b]">
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                fill="none"
                                className="h-4 w-4 shrink-0 text-[#b4232c]"
                              >
                                <rect
                                  x="2.25"
                                  y="4.25"
                                  width="15.5"
                                  height="11.5"
                                  rx="2"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                />
                                <path
                                  d="M3 5.5L10 10.75L17 5.5"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                              <span>
                                {item.nombre}{" "}
                                <span className="font-normal text-[#6b594d]">
                                  · {item.ciudad}
                                </span>
                              </span>
                            </p>
                            {item.createdAt && (
                              <p className="text-xs text-[#7c695b]">
                                {new Date(item.createdAt).toLocaleString("es-MX", {
                                  dateStyle: "medium",
                                  timeStyle: "short",
                                })}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => seleccionarCartaReciente(item)}
                            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-[#163a2b]/30 bg-white px-3 py-1.5 text-xs font-semibold text-[#163a2b] transition hover:bg-[#163a2b] hover:text-white cursor-pointer"
                          >
                            <Image
                              src="/images/santa-face.svg"
                              alt=""
                              width={16}
                              height={16}
                              className="h-4 w-4 shrink-0"
                            />
                            Ver postal de Santa
                          </button>
                        </div>
                        <p className="mt-2.5 text-sm text-[#3a2d26] line-clamp-2">
                          “{item.carta ?? item.respuesta.saludo}”
                        </p>
                        {typeof item.respuesta?.nivel_espiritu_navideno === "number" && (
                          <div className="mt-3 flex justify-end">
                            <MedidorEspirituNavideno
                              nivel={item.respuesta.nivel_espiritu_navideno}
                            />
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
