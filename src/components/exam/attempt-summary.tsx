"use client"

import { useEffect, useState } from "react"
import { animate } from "animejs"
import { motion } from "motion/react"
import { fmt } from "@/lib/grading"

const dateFmt = (ms: number) => {
  const d = new Date(ms)
  const s = d.toLocaleString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const durationFmt = (ms: number) => {
  const total = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return [h && `${h} hora${h > 1 ? "s" : ""}`, m && `${m} minuto${m > 1 ? "s" : ""}`, !h && `${s} segundo${s !== 1 ? "s" : ""}`]
    .filter(Boolean)
    .join(" ")
}

function CountUp({ value, decimals = 2, suffix = "" }: { value: number; decimals?: number; suffix?: string }) {
  // Arranca mostrando el valor final: si la animación no corre (pestaña oculta), el número igual se ve.
  const [shown, setShown] = useState(value)
  useEffect(() => {
    const obj = { v: 0 }
    const a = animate(obj, {
      v: value,
      duration: 1400,
      ease: "outExpo",
      onUpdate: () => setShown(obj.v),
      onComplete: () => setShown(value),
    })
    return () => {
      a.pause()
    }
  }, [value])
  return (
    <span className="tabular-nums">
      {shown.toLocaleString("es-AR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix}
    </span>
  )
}

function Bar({ value, max, delay }: { value: number; max: number; delay: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
      <motion.div
        className="h-full rounded-full bg-foreground"
        initial={{ width: 0 }}
        animate={{ width: `${(value / max) * 100}%` }}
        transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}

type Props = {
  startedAt: number
  finishedAt: number
  score: number
  max: number
  theory: { score: number; max: number; correct: number }
  sql: { score: number; max: number; answered: number; count: number }
}

export function AttemptSummary({ startedAt, finishedAt, score, max, theory, sql }: Props) {
  const pct = Math.round((score / max) * 100)
  const rows: [string, React.ReactNode][] = [
    ["Comenzado el", dateFmt(startedAt)],
    ["Estado", "Finalizado"],
    ["Finalizado en", dateFmt(finishedAt)],
    ["Tiempo empleado", durationFmt(finishedAt - startedAt)],
    [
      "Calificación",
      <span key="c">
        <b className="font-semibold">
          <CountUp value={score} />
        </b>{" "}
        de {fmt(max)} (<CountUp value={pct} decimals={0} suffix="%" />)
      </span>,
    ],
  ]
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="grid overflow-hidden rounded-xl border bg-card md:grid-cols-[minmax(0,1fr)_280px]"
    >
      <table className="w-full text-[14px]">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b last:border-0">
              <th className="w-44 px-5 py-3 text-left align-top font-normal text-muted-foreground">{k}</th>
              <td className="px-5 py-3">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-col justify-center gap-5 border-t bg-muted/30 p-5 md:border-t-0 md:border-l">
        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
            <span>Teoría</span>
            <span className="text-muted-foreground tabular-nums">
              {fmt(theory.score)} / {fmt(theory.max)}
            </span>
          </div>
          <Bar value={theory.score} max={theory.max} delay={0.2} />
          <p className="mt-1 text-[11px] text-muted-foreground">{theory.correct} de {theory.max} completamente correctas</p>
        </div>
        <div>
          <div className="mb-1.5 flex items-baseline justify-between text-[13px]">
            <span>Consultas SQL</span>
            <span className="text-muted-foreground tabular-nums">
              {fmt(sql.score)} / {fmt(sql.max)}
            </span>
          </div>
          <Bar value={sql.score} max={sql.max} delay={0.35} />
          <p className="mt-1 text-[11px] text-muted-foreground">{sql.answered} de {sql.count} respondidas</p>
        </div>
      </div>
    </motion.div>
  )
}
