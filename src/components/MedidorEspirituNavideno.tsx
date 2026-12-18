interface MedidorEspirituNavidenoProps {
  nivel: number;
  className?: string;
}

const MAX_NIVEL = 10;

/**
 * Reusable 1-10 Christmas spirit rating gauge rendered as Christmas cookies.
 */
export function MedidorEspirituNavideno({
  nivel,
  className = "",
}: MedidorEspirituNavidenoProps) {
  const nivelSeguro = Number.isFinite(nivel)
    ? Math.min(MAX_NIVEL, Math.max(1, Math.round(nivel)))
    : 1;

  return (
    <div
      role="img"
      aria-label={`Nivel de espíritu navideño: ${nivelSeguro} de ${MAX_NIVEL}`}
      title={`Espíritu navideño: ${nivelSeguro}/${MAX_NIVEL}`}
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#e3cfa8] bg-[#fdf6e7] px-2.5 py-1 ${className}`.trim()}
    >
      <span className="text-[11px] font-semibold text-[#6b4f2b] mr-0.5">
        Espíritu:
      </span>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: MAX_NIVEL }, (_, index) => {
          const activa = index < nivelSeguro;
          return (
            <svg
              key={index}
              viewBox="0 0 20 20"
              className={`h-3.5 w-3.5 transition-opacity ${
                activa ? "opacity-100" : "opacity-25 grayscale"
              }`}
            >
              <circle
                cx="10"
                cy="10"
                r="8.25"
                fill={activa ? "#d89b52" : "#cbb89d"}
                stroke={activa ? "#8c5321" : "#8f7d68"}
                strokeWidth="1.25"
              />
              {/* Festive chocolate/sprinkle chips */}
              <circle cx="7" cy="7.5" r="1.15" fill={activa ? "#9e1f28" : "#7c6b58"} />
              <circle cx="12.5" cy="7" r="1.15" fill={activa ? "#165b33" : "#7c6b58"} />
              <circle cx="10.5" cy="11" r="1.2" fill={activa ? "#5c2e0e" : "#7c6b58"} />
              <circle cx="6.8" cy="12.5" r="1.05" fill={activa ? "#165b33" : "#7c6b58"} />
              <circle cx="13.2" cy="13" r="1.05" fill={activa ? "#9e1f28" : "#7c6b58"} />
            </svg>
          );
        })}
      </span>
    </div>
  );
}
