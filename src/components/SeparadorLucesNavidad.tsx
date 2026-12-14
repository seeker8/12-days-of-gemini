import { LUCES_NAVIDAD } from "@/lib/constants";

/** Decorative blinking Christmas-lights string separator. */
export function SeparadorLucesNavidad() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden select-none bg-transparent"
    >
      {/* Cable sutil de la serie navideña */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-start justify-between border-t-2 border-[#2c4234]/70 pt-0">
          {LUCES_NAVIDAD.map((luz, idx) => (
            <div
              key={idx}
              className={`flex flex-col items-center ${
                idx >= 10 ? "hidden sm:flex" : "flex"
              } ${idx >= 14 ? "sm:hidden md:flex" : ""}`}
            >
              {/* Casquillo */}
              <span className="h-1.5 w-2 rounded-b-[2px] bg-[#2c4234]" />
              {/* Bombilla */}
              <span
                className="christmas-bulb h-3.5 w-2.5 rounded-t-[3px] rounded-b-full"
                style={{
                  backgroundColor: luz.color,
                  boxShadow: `0 2px 8px ${luz.glow}, 0 0 4px ${luz.glow}`,
                  animationDelay: idx % 2 === 0 ? "0s" : "-0.8s",
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
