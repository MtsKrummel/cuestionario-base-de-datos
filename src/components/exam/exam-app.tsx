"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { motion } from "motion/react"
import { ArrowRightIcon, ClockIcon, LayersIcon, RotateCcwIcon, SendIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { theoryQuestions } from "@/data/theory"
import { sqlQuestions } from "@/data/sql"
import type { Answer, Grade, Question } from "@/lib/types"
import { fmt, gradeQuestion, isAnswered, pointsFor } from "@/lib/grading"
import { QuestionCard } from "./question-card"
import { QuizNav } from "./quiz-nav"
import { AttemptSummary } from "./attempt-summary"
import { InfoBlocks } from "./info-blocks"
import { Flashcards } from "./flashcards"
import { SiteHeader } from "./site-header"

type Attempt = {
  answers: Record<string, Answer>
  flags: string[]
  startedAt: number
  finishedAt?: number
}

const KEY = "parcial-bd-attempt-v1"
const TIME_LIMIT = 90 * 60_000
const questions: Question[] = [...theoryQuestions, ...sqlQuestions]
const MAX = questions.reduce((a, q) => a + pointsFor(q), 0)

const fresh = (): Attempt => ({ answers: {}, flags: [], startedAt: Date.now() })

function clock(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = t % 60
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

function SectionTitle({ k, title, sub }: { k: string; title: string; sub: string }) {
  return (
    <div className="mb-6">
      <p className="mb-1 font-mono text-[12px] text-muted-foreground">{k}</p>
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-[14px] text-muted-foreground">{sub}</p>
    </div>
  )
}

export function ExamApp() {
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [now, setNow] = useState(0)
  const [confirm, setConfirm] = useState(false)

  useEffect(() => {
    let a: Attempt | null = null
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) a = JSON.parse(raw)
    } catch {}
    // localStorage solo existe en el cliente: se hidrata después del montaje.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAttempt(a ?? fresh())
    setNow(Date.now())
  }, [])

  useEffect(() => {
    if (!attempt) return
    try {
      localStorage.setItem(KEY, JSON.stringify(attempt))
    } catch {}
  }, [attempt])

  const review = !!attempt?.finishedAt
  const startedAt = attempt?.startedAt

  const finish = useCallback(() => {
    setAttempt((a) => (a ? { ...a, finishedAt: Math.min(Date.now(), a.startedAt + TIME_LIMIT) } : a))
    setConfirm(false)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }, [])

  // Reloj del intento: se cierra solo al agotarse el tiempo, como en el campus.
  useEffect(() => {
    if (review || startedAt === undefined) return
    const deadline = startedAt + TIME_LIMIT
    const tick = () => {
      const n = Date.now()
      setNow(n)
      if (n >= deadline) finish()
    }
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [review, startedAt, finish])

  const remaining = attempt ? attempt.startedAt + TIME_LIMIT - now : TIME_LIMIT

  const onAnswer = useCallback((id: string, ans: Answer) => {
    setAttempt((a) => (a && !a.finishedAt ? { ...a, answers: { ...a.answers, [id]: ans } } : a))
  }, [])
  const onFlag = useCallback((id: string) => {
    setAttempt((a) => (a ? { ...a, flags: a.flags.includes(id) ? a.flags.filter((f) => f !== id) : [...a.flags, id] } : a))
  }, [])

  const restart = () => {
    setAttempt(fresh())
    setNow(Date.now())
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const grades = useMemo(() => {
    const g: Record<string, Grade> = {}
    if (!attempt || !review) return g
    for (const q of questions) g[q.id] = gradeQuestion(q, attempt.answers[q.id])
    return g
  }, [attempt, review])

  const totals = useMemo(() => {
    const sum = (qs: Question[]) => qs.reduce((a, q) => a + (grades[q.id]?.score ?? 0), 0)
    return {
      score: sum(questions),
      theory: {
        score: sum(theoryQuestions),
        max: theoryQuestions.length,
        correct: theoryQuestions.filter((q) => grades[q.id]?.state === "correct").length,
      },
      sql: {
        score: sum(sqlQuestions),
        max: sqlQuestions.length * 2,
        count: sqlQuestions.length,
        answered: sqlQuestions.filter((q) => grades[q.id] && grades[q.id].state !== "unanswered").length,
      },
    }
  }, [grades])

  if (!attempt) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-5 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
      </div>
    )
  }

  const answered = questions.filter((q) => isAnswered(q, attempt.answers[q.id])).length

  const timer = !review ? (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${remaining < 10 * 60_000 ? "border-red-500/40 text-red-600 dark:text-red-400" : "text-muted-foreground"}`}
    >
      <ClockIcon className="size-3" />
      {clock(remaining)}
    </span>
  ) : null

  const navFooter = review ? (
    <div className="grid gap-2">
      <Button onClick={restart}>
        <RotateCcwIcon /> Nuevo intento
      </Button>
      <Button variant="outline" asChild>
        <a href="#flashcards">
          <LayersIcon /> Practicar con flashcards
        </a>
      </Button>
    </div>
  ) : (
    <div className="grid gap-2">
      <p className="text-[12px] text-muted-foreground">
        {answered} de {questions.length} respondidas
      </p>
      <Button onClick={() => setConfirm(true)}>
        Terminar intento… <ArrowRightIcon />
      </Button>
    </div>
  )

  const renderQ = (q: Question, i: number) => (
    <QuestionCard
      key={q.id + (review ? "-r" : "")}
      q={q}
      n={i + 1}
      answer={attempt.answers[q.id]}
      flagged={attempt.flags.includes(q.id)}
      review={review}
      grade={grades[q.id]}
      onAnswer={onAnswer}
      onFlag={onFlag}
    />
  )

  return (
    <>
      <SiteHeader />

      {/* Hero */}
      <div className="relative overflow-hidden border-b">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_100%_at_50%_0%,#000_30%,transparent_80%)] opacity-60" />
        <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-10 sm:px-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-[12px]">
              <span className="rounded-full border bg-background px-2.5 py-0.5 text-muted-foreground">TUP-BD · Bases de Datos I</span>
              <span className="rounded-full border bg-background px-2.5 py-0.5 text-muted-foreground">Clase 13 — 2do Parcial</span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 ${review ? "bg-background text-foreground" : "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"}`}
              >
                <span className={`size-1.5 rounded-full ${review ? "bg-foreground" : "animate-pulse bg-emerald-500"}`} />
                {review ? "Finalizado" : "En curso"}
              </span>
            </div>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-balance sm:text-[40px] sm:leading-[1.1]">
              Parcial 2 - Parte Práctica 2026 - COM3 - GB
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">{review ? "Revisión del intento" : "Intento de práctica"}</p>
          </motion.div>

          <div className="mt-8">
            {review && attempt.finishedAt ? (
              <AttemptSummary
                startedAt={attempt.startedAt}
                finishedAt={attempt.finishedAt}
                score={totals.score}
                max={MAX}
                theory={totals.theory}
                sql={totals.sql}
              />
            ) : (
              <div className="grid grid-cols-3 divide-x overflow-hidden rounded-xl border bg-card sm:max-w-xl">
                {[
                  [String(questions.length), "preguntas"],
                  [fmt(MAX), "puntos"],
                  ["1 h 30 min", "tiempo límite"],
                ].map(([v, l]) => (
                  <div key={l} className="px-4 py-3">
                    <p className="text-lg font-semibold tracking-tight">{v}</p>
                    <p className="text-[12px] text-muted-foreground">{l}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="min-w-0 space-y-16">
          <div>
            <SectionTitle k="01 · Parte teórica" title="Modelo relacional, mapeo y T-SQL" sub={`${theoryQuestions.length} preguntas · 1,00 punto cada una · las de selección múltiple descuentan por opción incorrecta`} />
            <div className="space-y-6">{theoryQuestions.map((q, i) => renderQ(q, i))}</div>
          </div>

          <div>
            <SectionTitle k="02 · Parte práctica" title="Consultas SQL sobre ClinicaVeterinaria" sub={`${sqlQuestions.length} consultas · 2,00 puntos cada una · corrección automática orientativa + resolución de referencia`} />
            <div className="space-y-6">
              <InfoBlocks />
              {sqlQuestions.map((q, i) => renderQ(q, i + theoryQuestions.length))}
            </div>
          </div>

          {!review && (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">¿Terminaste?</p>
                <p className="text-[13px] text-muted-foreground">
                  Respondiste {answered} de {questions.length}. Al enviar vas a ver la revisión con las respuestas correctas.
                </p>
              </div>
              <Button onClick={() => setConfirm(true)}>
                <SendIcon /> Enviar todo y terminar
              </Button>
            </div>
          )}

          <div className="border-t pt-16">
            <Flashcards />
          </div>
        </div>

        <aside className="order-first lg:order-none">
          <div className="lg:sticky lg:top-20">
            <QuizNav
              questions={questions}
              answers={attempt.answers}
              flags={attempt.flags}
              review={review}
              grades={grades}
              footer={navFooter}
              timer={timer}
            />
          </div>
        </aside>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-8 text-[12px] text-muted-foreground sm:flex-row sm:justify-between sm:px-6">
          <span>Simulacro de práctica · Bases de Datos I · TUP 2026</span>
          <span>Material: filminas de clase, cuestionarios y clases 7 a 12</span>
        </div>
      </footer>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Resumen del intento</AlertDialogTitle>
            <AlertDialogDescription>
              Respondiste {answered} de {questions.length} preguntas
              {attempt.flags.length > 0 && ` y marcaste ${attempt.flags.length}`}. Una vez que envíes no vas a poder cambiar tus respuestas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver al intento</AlertDialogCancel>
            <AlertDialogAction onClick={finish}>Enviar todo y terminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
