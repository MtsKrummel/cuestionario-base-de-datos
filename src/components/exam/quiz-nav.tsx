"use client"

import { useEffect, useRef } from "react"
import { animate, stagger } from "animejs"
import { cn } from "@/lib/utils"
import type { Answer, Grade, Question } from "@/lib/types"
import { isAnswered } from "@/lib/grading"

type Props = {
  questions: Question[]
  answers: Record<string, Answer>
  flags: string[]
  review: boolean
  grades: Record<string, Grade>
  footer: React.ReactNode
  timer?: React.ReactNode
}

function cellClass(q: Question, a: Answer, review: boolean, g?: Grade) {
  if (!review) return isAnswered(q, a) ? "bg-foreground/85 text-background border-transparent" : "bg-muted/40"
  if (!g || g.state === "unanswered") return "bg-background text-muted-foreground"
  const f = g.fraction
  if (f >= 0.999) return "bg-emerald-500 text-white border-transparent"
  if (f > 0) return "bg-amber-400 text-amber-950 border-transparent"
  return "bg-red-500 text-white border-transparent"
}

export function QuizNav({ questions, answers, flags, review, grades, footer, timer }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return
    const cells = ref.current.querySelectorAll(".nav-cell")
    const anim = animate(cells, {
      scale: [0.4, 1],
      opacity: [0, 1],
      delay: stagger(14, { from: "first" }),
      duration: 520,
      ease: "outBack(1.6)",
    })
    return () => {
      anim.revert()
    }
  }, [review])

  const theoryCount = questions.filter((q) => q.kind !== "sql").length
  const groups = [
    { label: "Teoría", from: 0, to: theoryCount },
    { label: "SQL", from: theoryCount, to: questions.length },
  ]

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">Navegación por el cuestionario</h3>
        {timer}
      </div>
      <div ref={ref} className="space-y-3">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="mb-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{g.label}</p>
            <div className="grid grid-cols-10 gap-1.5 lg:grid-cols-5">
              {questions.slice(g.from, g.to).map((q, i) => {
                const n = g.from + i + 1
                const flagged = flags.includes(q.id)
                return (
                  <a
                    key={q.id}
                    href={`#q-${n}`}
                    onClick={(e) => {
                      e.preventDefault()
                      document.getElementById(`q-${n}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }}
                    className={cn(
                      "nav-cell relative grid aspect-square place-items-center rounded-[5px] border text-[11px] font-medium tabular-nums transition-transform hover:-translate-y-0.5",
                      cellClass(q, answers[q.id], review, grades[q.id])
                    )}
                    aria-label={`Pregunta ${n}${flagged ? " (marcada)" : ""}`}
                  >
                    {n}
                    {flagged && (
                      <span className="absolute -top-px -right-px size-0 border-t-[8px] border-l-[8px] border-t-foreground border-l-transparent" />
                    )}
                  </a>
                )
              })}
            </div>
          </div>
        ))}
      </div>
      {review && (
        <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-emerald-500" /> correcta</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-amber-400" /> parcial</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm bg-red-500" /> incorrecta</span>
          <span className="flex items-center gap-1"><i className="size-2 rounded-sm border" /> sin contestar</span>
        </div>
      )}
      <div className="mt-4 border-t pt-4">{footer}</div>
    </div>
  )
}
