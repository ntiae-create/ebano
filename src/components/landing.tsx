import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { getPeerId, getStoredName, listTables, setStoredName } from "@/lib/game/storage";
import { makeCode } from "@/lib/game/world";
import { emptyTable } from "@/lib/game/world";
import { saveTable } from "@/lib/game/storage";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

export function Landing() {
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [recent, setRecent] = useState<{ code: string; filled: number }[]>([]);

  useEffect(() => {
    setName(getStoredName());
    setRecent(listTables());
  }, []);

  function goCreate() {
    const n = name.trim() || "Jogador";
    setStoredName(n);
    const c = makeCode();
    const table = emptyTable(c, getPeerId());
    saveTable(table);
    void nav({ to: "/mesa/$code", params: { code: c } });
  }

  function goJoin() {
    const c = code.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
    if (!c) return;
    setStoredName(name.trim() || "Jogador");
    void nav({ to: "/mesa/$code", params: { code: c } });
  }

  return (
    <main className="relative min-h-dvh overflow-hidden bg-bg text-fg">
      <div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden>
        <Grain />
      </div>
      <div className="mx-auto flex min-h-dvh max-w-5xl flex-col justify-between px-5 py-8 sm:px-8">
        <header className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.22em] text-faint">Mesa de RPG</span>
          <span className="text-[11px] text-faint">10 lugares · tempo real</span>
        </header>

        <section className="max-w-xl py-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">Abra a mesa</p>
          <h1 className="mt-3 font-display text-5xl font-medium leading-[1.05] tracking-[-0.03em] text-fg sm:text-7xl">
            Ébano
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Dez assentos. Um mestre. Um continente de academia, portais com guardiões, masmorras com semente e chefes até o nível 700.
          </p>

          <div className="mt-10 max-w-sm space-y-3">
            <label className="block">
              <span className="mb-1.5 block text-[11px] uppercase tracking-[0.16em] text-faint">Seu nome na mesa</span>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Como vão te chamar" maxLength={24} />
            </label>
            <Button className="w-full" size="lg" onClick={goCreate}>
              Abrir mesa nova
            </Button>
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Código da mesa"
                className="uppercase"
                maxLength={16}
                onKeyDown={(e) => e.key === "Enter" && goJoin()}
              />
              <Button variant="secondary" onClick={goJoin}>
                Entrar
              </Button>
            </div>
          </div>

          {recent.length > 0 && (
            <div className="mt-10">
              <p className="mb-2 text-[11px] uppercase tracking-[0.16em] text-faint">Mesas neste aparelho</p>
              <ul className="space-y-1">
                {recent.slice(0, 4).map((t) => (
                  <li key={t.code}>
                    <button
                      type="button"
                      className="text-sm text-muted hover:text-fg"
                      onClick={() => nav({ to: "/mesa/$code", params: { code: t.code } })}
                    >
                      {t.code} · {t.filled}/10 fichas
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <footer className="flex flex-wrap gap-x-8 gap-y-2 text-[11px] text-faint">
          <span>30 classes · 20 raças</span>
          <span>8 afinidades · 8 brasões</span>
          <span>22 continentes</span>
          <span>Nível 120 / chefes 700</span>
        </footer>
      </div>
    </main>
  );
}

function Grain() {
  return (
    <svg className="size-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.9  0 0 0 0 0.85  0 0 0 0.06 0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
  );
}
