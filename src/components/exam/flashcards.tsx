"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { animate } from "animejs"
import { RotateCcwIcon, ShuffleIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { decks, flashcards, type Flashcard } from "@/data/flashcards"
import { highlightSql } from "./sql-code"

type CardState = { due: number; interval: number; ease: number; reps: number; lapses: number }
type Rating = 1 | 2 | 3 | 4

const KEY = "parcial-bd-srs-v1"
const MIN = 60_000
const DAY = 86_400_000
const LEARN_AHEAD = 20 * MIN

function schedule(s: CardState | undefined, r: Rating, now: number): CardState {
  const prev = s ?? { due: 0, interval: 0, ease: 2.5, reps: 0, lapses: 0 }
  const ease = Math.max(1.3, prev.ease + (r === 1 ? -0.2 : r === 2 ? -0.15 : r === 4 ? 0.15 : 0))
  const reps = prev.reps + 1
  if (r === 1) return { ...prev, ease, reps, interval: 0, lapses: prev.lapses + 1, due: now + MIN }
  if (r === 2) {
    if (prev.interval === 0) return { ...prev, ease, reps, interval: 0, due: now + 6 * MIN }
    const interval = Math.max(1, prev.interval * 1.2)
    return { ...prev, ease, reps, interval, due: now + interval * DAY }
  }
  if (r === 3) {
    const interval = prev.interval === 0 ? (prev.reps === 0 ? 0 : 1) : prev.interval * prev.ease
    if (interval === 0) return { ...prev, ease, reps, interval: 0, due: now + 10 * MIN }
    return { ...prev, ease, reps, interval, due: now + interval * DAY }
  }
  const interval = prev.interval === 0 ? 4 : prev.interval * prev.ease * 1.3
  return { ...prev, ease, reps, interval, due: now + interval * DAY }
}

function label(ms: number) {
  if (ms < 60 * MIN) return `${Math.max(1, Math.round(ms / MIN))} min`
  if (ms < DAY) return `${Math.round(ms / (60 * MIN))} h`
  const d = ms / DAY
  return d < 30 ? `${Math.round(d)} d` : `${(d / 30).toFixed(1)} m`
}

function load(): Record<string, CardState> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}")
  } catch {
    return {}
  }
}

const ratings: { r: Rating; name: string; cls: string }[] = [
  { r: 1, name: "Otra vez", cls: "hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400" },
  { r: 2, name: "Difícil", cls: "hover:border-amber-500/50 hover:text-amber-600 dark:hover:text-amber-400" },
  { r: 3, name: "Bien", cls: "hover:border-emerald-500/50 hover:text-emerald-600 dark:hover:text-emerald-400" },
  { r: 4, name: "Fácil", cls: "hover:border-sky-500/50 hover:text-sky-600 dark:hover:text-sky-400" },
]

function Done({ onCram }: { onCram: () => void }) {
  const path = useRef<SVGPathElement>(null)
  useEffect(() => {
    if (!path.current) return
    const a = animate(path.current, { strokeDashoffset: [1, 0], duration: 900, delay: 150, ease: "outQuart" })
    return () => {
      a.pause()
    }
  }, [])
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border bg-card p-8 text-center"
    >
      <svg viewBox="0 0 52 52" className="size-14">
        <circle cx="26" cy="26" r="24" className="fill-none stroke-border" strokeWidth="2" />
        <path
          ref={path}
          d="M15 27 l7 7 l15 -16"
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset="1"
          className="fill-none stroke-emerald-500"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div>
        <p className="font-semibold">¡Terminaste por ahora!</p>
        <p className="mt-1 text-[13px] text-muted-foreground">No quedan cartas pendientes en este mazo. Volvé más tarde o seguí practicando igual.</p>
      </div>
      <Button variant="outline" onClick={onCram}>
        <ShuffleIcon /> Repasar todas igual
      </Button>
    </motion.div>
  )
}

export function Flashcards() {
  const [srs, setSrs] = useState<Record<string, CardState>>({})
  const [deck, setDeck] = useState<string>("Todas")
  const [flipped, setFlipped] = useState(false)
  const [now, setNow] = useState(0)
  const [cram, setCram] = useState<string[] | null>(null)
  const [active, setActive] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    // localStorage solo existe en el cliente: se hidrata después del montaje.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSrs(load())
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const pool = useMemo(() => flashcards.filter((c) => deck === "Todas" || c.deck === deck), [deck])

  const stats = useMemo(() => {
    let nuevas = 0
    let aprendiendo = 0
    let repaso = 0
    for (const c of pool) {
      const s = srs[c.id]
      if (!s) nuevas++
      else if (s.interval === 0 && s.due <= now + LEARN_AHEAD) aprendiendo++
      else if (s.interval > 0 && s.due <= now) repaso++
    }
    return { nuevas, aprendiendo, repaso }
  }, [pool, srs, now])

  const current: Flashcard | undefined = useMemo(() => {
    if (cram) return flashcards.find((c) => c.id === cram[0])
    const started = pool.filter((c) => srs[c.id] && srs[c.id].due <= now).sort((a, b) => srs[a.id].due - srs[b.id].due)
    if (started.length) return started[0]
    const fresh = pool.find((c) => !srs[c.id])
    if (fresh) return fresh
    const ahead = pool
      .filter((c) => srs[c.id] && srs[c.id].interval === 0 && srs[c.id].due <= now + LEARN_AHEAD)
      .sort((a, b) => srs[a.id].due - srs[b.id].due)
    return ahead[0]
  }, [pool, srs, now, cram])

  const rate = useCallback(
    (r: Rating) => {
      if (!current) return
      const t = Date.now()
      const next = { ...srs, [current.id]: schedule(srs[current.id], r, t) }
      setSrs(next)
      try {
        localStorage.setItem(KEY, JSON.stringify(next))
      } catch {}
      setNow(t)
      setFlipped(false)
      if (cram) {
        const rest = cram.slice(1)
        setCram(r === 1 ? [...rest, current.id] : rest.length ? rest : null)
      }
    },
    [current, srs, cram]
  )

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === "INPUT" || tag === "TEXTAREA") return
      if (e.key === " " || e.key === "Enter") {
        if (!current) return
        e.preventDefault()
        setFlipped((f) => !f)
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        rate(Number(e.key) as Rating)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, flipped, current, rate])

  const reset = () => {
    setSrs({})
    setCram(null)
    setFlipped(false)
    try {
      localStorage.removeItem(KEY)
    } catch {}
  }

  const startCram = () => {
    const ids = pool.map((c) => c.id).sort(() => Math.random() - 0.5)
    setCram(ids)
    setFlipped(false)
  }

  return (
    <section id="flashcards" ref={sectionRef} className="scroll-mt-20">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 font-mono text-[12px] text-muted-foreground">03 · Repaso espaciado</p>
          <h2 className="text-2xl font-semibold tracking-tight">Flashcards</h2>
          <p className="mt-1 max-w-xl text-[14px] text-muted-foreground">
            {flashcards.length} cartas al estilo Anki con lo que entra en el parcial. Tu progreso se guarda en este navegador.
          </p>
        </div>
        <div className="flex items-center gap-4 text-[13px]">
          <span className="tabular-nums"><b className="text-sky-600 dark:text-sky-400">{stats.nuevas}</b> nuevas</span>
          <span className="tabular-nums"><b className="text-red-600 dark:text-red-400">{stats.aprendiendo}</b> aprendiendo</span>
          <span className="tabular-nums"><b className="text-emerald-600 dark:text-emerald-400">{stats.repaso}</b> para repasar</span>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-1.5">
        {["Todas", ...decks].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              setDeck(d)
              setCram(null)
              setFlipped(false)
            }}
            className={cn(
              "relative rounded-full border px-3 py-1 text-[12.5px] transition-colors",
              deck === d ? "border-foreground text-background" : "bg-background text-muted-foreground hover:text-foreground"
            )}
          >
            {deck === d && (
              <motion.span layoutId="deck-pill" className="absolute inset-0 rounded-full bg-foreground" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />
            )}
            <span className="relative">{d}</span>
          </button>
        ))}
      </div>

      <div className="mx-auto max-w-2xl">
        {!current ? (
          <Done onCram={startCram} />
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between text-[12px] text-muted-foreground">
              <span className="rounded-full border px-2 py-0.5">{current.deck}</span>
              {cram ? <span>Repaso libre · quedan {cram.length}</span> : <span>Espacio para girar · 1–4 para calificar</span>}
            </div>
            <div className="[perspective:1400px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id + (cram ? cram.length : "")}
                  initial={{ opacity: 0, x: 40, rotate: 1.5 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  exit={{ opacity: 0, x: -40, rotate: -1.5 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.button
                    type="button"
                    onClick={() => setFlipped((f) => !f)}
                    animate={{ rotateY: flipped ? 180 : 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 26 }}
                    style={{ transformStyle: "preserve-3d" }}
                    className="relative grid min-h-72 w-full cursor-pointer text-left"
                    aria-label={flipped ? "Mostrar pregunta" : "Mostrar respuesta"}
                  >
                    <div
                      style={{ backfaceVisibility: "hidden" }}
                      className="col-start-1 row-start-1 flex flex-col items-center justify-center rounded-2xl border bg-card p-8 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]"
                    >
                      <p className="text-xl font-medium tracking-tight text-balance">{current.front}</p>
                      <p className="mt-6 text-[12px] text-muted-foreground">Tocá para ver la respuesta</p>
                    </div>
                    <div
                      style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                      className="col-start-1 row-start-1 flex flex-col justify-center rounded-2xl border bg-card p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]"
                    >
                      <p className="mb-3 text-[13px] text-muted-foreground">{current.front}</p>
                      <p className="text-[16px] leading-relaxed">{current.back}</p>
                      {current.code && (
                        <pre className="mt-4 overflow-x-auto rounded-lg border bg-muted/40 p-3 font-mono text-[12.5px]">
                          <code>{highlightSql(current.code)}</code>
                        </pre>
                      )}
                    </div>
                  </motion.button>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-4 h-16">
              <AnimatePresence mode="wait">
                {flipped ? (
                  <motion.div
                    key="rate"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="grid grid-cols-4 gap-2"
                  >
                    {ratings.map(({ r, name, cls }) => {
                      const preview = schedule(srs[current.id], r, now)
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() => rate(r)}
                          className={cn("flex flex-col items-center rounded-lg border bg-background py-2 text-[13px] font-medium transition-colors", cls)}
                        >
                          {name}
                          <span className="text-[11px] font-normal text-muted-foreground">{label(preview.due - now)}</span>
                        </button>
                      )
                    })}
                  </motion.div>
                ) : (
                  <motion.div key="show" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <Button className="h-11 w-full" onClick={() => setFlipped(true)}>
                      Mostrar respuesta
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}
        <div className="mt-6 flex justify-center gap-2">
          {!cram && current && (
            <Button variant="ghost" size="sm" onClick={startCram}>
              <ShuffleIcon /> Repaso libre
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcwIcon /> Reiniciar progreso
          </Button>
        </div>
      </div>
    </section>
  )
}
