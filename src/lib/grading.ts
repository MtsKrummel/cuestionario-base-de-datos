import type { Answer, Grade, Question } from "./types"

export const THEORY_POINTS = 1
export const SQL_POINTS = 2

export const pointsFor = (q: Question) => (q.kind === "sql" ? SQL_POINTS : THEORY_POINTS)

const stripAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "")

export function normalizeText(s: string) {
  return stripAccents(s).toLowerCase().trim().replace(/\s+/g, " ")
}

export function normalizeSql(s: string) {
  return stripAccents(
    s
      .replace(/--[^\n]*/g, " ")
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .toUpperCase()
  )
    .replace(/\bN'/g, "'")
    .replace(/\[([^\]]+)\]/g, "$1")
    .replace(/\bDBO\./g, "")
    .replace(/\s+/g, " ")
    .trim()
}

const round2 = (n: number) => Math.round(n * 100) / 100

export function gradeQuestion(q: Question, answer: Answer): Grade {
  const max = pointsFor(q)

  if (q.kind === "multi") {
    const sel = Array.isArray(answer) ? answer : []
    if (sel.length === 0) return { state: "unanswered", score: 0, max, fraction: 0 }
    const nc = q.correct.length
    const nw = q.options.length - nc
    const cs = sel.filter((s) => q.correct.includes(s)).length
    const ws = sel.length - cs
    // Puntaje tipo Moodle: cada correcta suma 1/nc, cada incorrecta resta 1/nw.
    const fraction = Math.max(0, cs / nc - (nw > 0 ? ws / nw : 0))
    const state = fraction >= 0.999 ? "correct" : fraction > 0 ? "partial" : "incorrect"
    return { state, score: round2(fraction * max), max, fraction, tooMany: sel.length > nc }
  }

  if (q.kind === "cloze" || q.kind === "short") {
    const txt = typeof answer === "string" ? normalizeText(answer) : ""
    if (!txt) return { state: "unanswered", score: 0, max, fraction: 0 }
    const ok = q.accepted.some((a) => normalizeText(a) === txt)
    return { state: ok ? "correct" : "incorrect", score: ok ? max : 0, max, fraction: ok ? 1 : 0 }
  }

  // SQL
  const raw = typeof answer === "string" ? answer.trim() : ""
  if (!raw) return { state: "unanswered", score: 0, max, fraction: 0 }
  const norm = normalizeSql(raw)
  const rubric = q.checks.map((c) => {
    const allOk = c.all ? c.all.every((r) => r.test(norm)) : true
    const anyOk = c.any ? c.any.some((r) => r.test(norm)) : true
    return { label: c.label, ok: allOk && anyOk, comment: c.comment, weight: c.weight }
  })
  const fraction = rubric.reduce((acc, r) => acc + (r.ok ? r.weight : 0), 0)
  // Redondeo a cuartos de punto, como en una corrección manual
  const score = Math.round(fraction * max * 4) / 4
  return {
    state: "finished",
    score,
    max,
    fraction,
    rubric: rubric.map(({ label, ok, comment }) => ({ label, ok, comment })),
  }
}

export function isAnswered(q: Question, a: Answer) {
  if (q.kind === "multi") return Array.isArray(a) && a.length > 0
  return typeof a === "string" && a.trim().length > 0
}

export const fmt = (n: number) => n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
