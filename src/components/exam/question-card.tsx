"use client"

import { memo } from "react"
import { AnimatePresence, motion } from "motion/react"
import { CheckIcon, FlagIcon, LightbulbIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import type { Answer, Grade, Question } from "@/lib/types"
import { fmt, isAnswered, pointsFor } from "@/lib/grading"
import { DerDiagram, QuestionExtra } from "./extras"
import { SqlCode, highlightSql } from "./sql-code"

type Props = {
  q: Question
  n: number
  answer: Answer
  flagged: boolean
  review: boolean
  grade?: Grade
  onAnswer: (id: string, a: Answer) => void
  onFlag: (id: string) => void
}

const stateMeta: Record<string, { label: string; cls: string }> = {
  correct: { label: "Correcta", cls: "text-emerald-700 dark:text-emerald-400" },
  partial: { label: "Parcialmente correcta", cls: "text-amber-700 dark:text-amber-400" },
  incorrect: { label: "Incorrecta", cls: "text-red-600 dark:text-red-400" },
  unanswered: { label: "Sin contestar", cls: "text-muted-foreground" },
  finished: { label: "Finalizado", cls: "text-foreground" },
}

function Mark({ ok }: { ok: boolean }) {
  return ok ? (
    <CheckIcon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={3} />
  ) : (
    <XIcon className="size-4 shrink-0 text-red-600 dark:text-red-400" strokeWidth={3} />
  )
}

function InfoBox({ q, n, answer, flagged, review, grade, onFlag }: Props) {
  const max = pointsFor(q)
  let status: React.ReactNode
  let points: string
  if (!review || !grade) {
    status = isAnswered(q, answer) ? "Respuesta guardada" : "Sin responder aún"
    points = `Puntúa como ${fmt(max)}`
  } else {
    const meta = stateMeta[grade.state]
    status = <span className={meta.cls}>{meta.label}</span>
    points = grade.state === "unanswered" ? `Se puntúa como 0 sobre ${fmt(max)}` : `Se puntúa ${fmt(grade.score)} sobre ${fmt(max)}`
  }
  return (
    <aside className="flex h-fit flex-row flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border bg-background px-3 py-2.5 text-[12px] md:sticky md:top-20 md:flex-col md:items-start md:gap-1.5">
      <div className="text-muted-foreground">
        Pregunta <span className="text-base font-semibold text-foreground tabular-nums">{n}</span>
      </div>
      <div className="font-medium">{status}</div>
      <div className="text-muted-foreground">{points}</div>
      <button
        type="button"
        onClick={() => onFlag(q.id)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md text-muted-foreground transition-colors hover:text-foreground md:mt-1",
          flagged && "text-red-600 hover:text-red-700 dark:text-red-400"
        )}
      >
        <FlagIcon className={cn("size-3.5", flagged && "fill-current")} />
        {flagged ? "Quitar marca" : "Marcar pregunta"}
      </button>
    </aside>
  )
}

function Feedback({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="overflow-hidden"
    >
      <div className="space-y-2 border-t border-amber-200/70 bg-amber-50/70 px-5 py-4 text-[14px] text-amber-950 dark:border-amber-500/15 dark:bg-amber-500/[0.06] dark:text-amber-100">
        {children}
      </div>
    </motion.div>
  )
}

function Explanation({ text }: { text: string }) {
  return (
    <p className="flex gap-2 pt-1 text-[13px] leading-relaxed text-amber-900/80 dark:text-amber-100/70">
      <LightbulbIcon className="mt-0.5 size-3.5 shrink-0" />
      <span>{text}</span>
    </p>
  )
}

function QuestionCardImpl(props: Props) {
  const { q, answer, review, grade, onAnswer } = props

  let body: React.ReactNode = null
  let feedback: React.ReactNode = null

  if (q.kind === "multi") {
    const sel = Array.isArray(answer) ? answer : []
    const toggle = (id: string) => onAnswer(q.id, sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id])
    const sorted = [...q.options].sort((a, b) => a.id.localeCompare(b.id))
    body = (
      <>
        <p className="leading-relaxed">{q.prompt}</p>
        {q.extra && <QuestionExtra extra={q.extra} />}
        {q.der && <DerDiagram der={q.der} />}
        {q.prompt2 && <p className="mt-3 leading-relaxed">{q.prompt2}</p>}
        <p className="mt-5 mb-2 text-[13px] text-muted-foreground">Seleccione una o más de una:</p>
        <div className="space-y-1.5">
          {q.options.map((o) => {
            const checked = sel.includes(o.id)
            const isCorrect = q.correct.includes(o.id)
            return (
              <label
                key={o.id}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border border-transparent px-3 py-2 transition-colors",
                  !review && "hover:border-border hover:bg-background",
                  !review && checked && "border-border bg-background",
                  review && "cursor-default",
                  review && isCorrect && "border-emerald-500/25 bg-emerald-500/[0.04]"
                )}
              >
                <Checkbox checked={checked} disabled={review} onCheckedChange={() => toggle(o.id)} className="mt-[3px]" />
                <span className="w-5 shrink-0 text-muted-foreground">{o.id}.</span>
                <span
                  className={cn(
                    "min-w-0 flex-1",
                    o.code && "font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap",
                    o.big && "font-serif text-2xl leading-none"
                  )}
                >
                  {o.text}
                </span>
                {review && checked && <Mark ok={isCorrect} />}
              </label>
            )
          })}
        </div>
      </>
    )
    if (review && grade) {
      const correctOpts = sorted.filter((o) => q.correct.includes(o.id))
      const anyCode = correctOpts.some((o) => o.code)
      const list = anyCode ? correctOpts.map((o) => `${o.id})`).join(", ") : correctOpts.map((o) => o.text).join(", ")
      feedback = (
        <Feedback>
          <p>
            {grade.state === "correct"
              ? "Respuesta correcta"
              : grade.state === "partial"
                ? "Respuesta parcialmente correcta."
                : "Respuesta incorrecta."}
          </p>
          {grade.tooMany && grade.state !== "correct" && <p>Ha seleccionado demasiadas opciones.</p>}
          <p>
            {q.correct.length > 1 ? "Las respuestas correctas son: " : "La respuesta correcta es: "}
            <span className={cn(q.options.some((o) => o.big) && "font-serif text-xl")}>{list}</span>
          </p>
          <Explanation text={q.explanation} />
        </Feedback>
      )
    }
  }

  if (q.kind === "cloze") {
    const val = typeof answer === "string" ? answer : ""
    body = (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-2 leading-relaxed">
        <span>{q.before}</span>
        <span className="inline-flex items-center gap-1.5">
          <Input
            value={val}
            disabled={review}
            onChange={(e) => onAnswer(q.id, e.target.value)}
            className="h-9 w-56 bg-background"
            aria-label="Respuesta"
            autoComplete="off"
          />
          {review && grade && grade.state !== "unanswered" && <Mark ok={grade.state === "correct"} />}
        </span>
        <span>{q.after}</span>
      </p>
    )
    if (review) {
      feedback = (
        <Feedback>
          <p>La respuesta correcta es: {q.answerDisplay}</p>
          <Explanation text={q.explanation} />
        </Feedback>
      )
    }
  }

  if (q.kind === "short") {
    const val = typeof answer === "string" ? answer : ""
    body = (
      <>
        <p className="leading-relaxed">{q.prompt}</p>
        <div className="mt-5 flex items-center gap-3">
          <span className="text-[14px]">Respuesta:</span>
          <Input
            value={val}
            disabled={review}
            onChange={(e) => onAnswer(q.id, e.target.value)}
            className="h-9 max-w-md bg-background"
            autoComplete="off"
          />
          {review && grade && grade.state !== "unanswered" && <Mark ok={grade.state === "correct"} />}
        </div>
      </>
    )
    if (review) {
      feedback = (
        <Feedback>
          <p>La respuesta correcta es: {q.answerDisplay}</p>
          <Explanation text={q.explanation} />
        </Feedback>
      )
    }
  }

  if (q.kind === "sql") {
    const val = typeof answer === "string" ? answer : ""
    body = (
      <>
        <p className="font-medium">
          {q.title} <span className="font-normal text-muted-foreground">— {fmt(pointsFor(q))} puntos</span>
        </p>
        <p className="mt-2 leading-relaxed">{q.prompt}</p>
        <div className="mt-4">
          {review ? (
            val.trim() ? (
              <pre className="overflow-x-auto rounded-lg border bg-background p-4 font-mono text-[12.5px] leading-relaxed">
                <code>{highlightSql(val)}</code>
              </pre>
            ) : null
          ) : (
            <div className="overflow-hidden rounded-lg border bg-background focus-within:ring-3 focus-within:ring-ring/30">
              <div className="flex items-center justify-between border-b px-3 py-1.5 text-[11px] text-muted-foreground">
                <span className="font-mono">consulta.sql</span>
                <span>Tab = 4 espacios</span>
              </div>
              <textarea
                value={val}
                spellCheck={false}
                onChange={(e) => onAnswer(q.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Tab") {
                    e.preventDefault()
                    const t = e.currentTarget
                    const { selectionStart: s, selectionEnd: en } = t
                    const next = val.slice(0, s) + "    " + val.slice(en)
                    onAnswer(q.id, next)
                    requestAnimationFrame(() => t.setSelectionRange(s + 4, s + 4))
                  }
                }}
                placeholder="SELECT …"
                className="block min-h-44 w-full resize-y bg-transparent p-4 font-mono text-[13px] leading-relaxed outline-none placeholder:text-muted-foreground/60"
              />
            </div>
          )}
        </div>
      </>
    )
    if (review && grade) {
      const failed = grade.rubric?.filter((r) => !r.ok) ?? []
      feedback = (
        <Feedback>
          <p className="font-medium">Resolución de referencia (SQL Server):</p>
          <SqlCode code={q.reference} className="text-foreground" />
          <p>Se aceptan soluciones equivalentes que devuelvan el resultado solicitado.</p>
          {grade.rubric && (
            <div className="pt-1">
              <p className="mb-1.5 text-[12px] font-medium tracking-wide uppercase opacity-70">Corrección automática</p>
              <ul className="grid gap-1 sm:grid-cols-2">
                {grade.rubric.map((r) => (
                  <li key={r.label} className="flex items-start gap-2 text-[13px]">
                    <Mark ok={r.ok} />
                    <span>{r.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="pt-1 font-medium">Comentario:</p>
          {grade.state === "unanswered" ? (
            <p className="text-[13px]">Sin contestar.</p>
          ) : failed.length ? (
            <ul className="list-disc pl-5 text-[13px]">
              {[...new Set(failed.map((f) => f.comment))].map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px]">¡Muy bien!</p>
          )}
          {q.tip && <Explanation text={q.tip} />}
        </Feedback>
      )
    }
  }

  return (
    <motion.section
      id={`q-${props.n}`}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="grid scroll-mt-24 gap-3 md:grid-cols-[150px_minmax(0,1fr)]"
    >
      <InfoBox {...props} />
      <div className="overflow-hidden rounded-xl border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="bg-muted/40 px-5 py-5 text-[15px]">{body}</div>
        <AnimatePresence initial={false}>{feedback}</AnimatePresence>
      </div>
    </motion.section>
  )
}

export const QuestionCard = memo(QuestionCardImpl)
