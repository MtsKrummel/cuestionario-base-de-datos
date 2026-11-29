export type DerAttr = {
  name: string
  key?: boolean
  partial?: boolean
  multi?: boolean
  composite?: string[]
}

export type DerEntity = { name: string; weak?: boolean; attrs: DerAttr[] }

export type Der =
  | {
      kind: "binary"
      left: DerEntity
      right: DerEntity
      rel: { name: string; identifying?: boolean; leftCard: string; rightCard: string; attrs?: string[] }
    }
  | {
      kind: "genspec"
      parent: DerEntity
      children: DerEntity[]
      constraint: "d" | "o"
      total: boolean
    }
  | {
      kind: "recursive"
      entity: DerEntity
      rel: { name: string; roles: [string, string]; cards: [string, string] }
    }
  | {
      kind: "aggregation"
      /** nombre de la agregación (el nuevo tipo de entidad) */
      name: string
      left: DerEntity
      right: DerEntity
      /** vínculo dentro de la agregación */
      inner: { name: string; leftCard: string; rightCard: string; attrs?: string[] }
      /** entidad externa que se vincula con la agregación */
      entity: DerEntity
      /** vínculo entre la agregación y la entidad externa */
      outer: { name: string; aggCard: string; entityCard: string; attrs?: string[] }
    }

export type Extra = "top-ties" | "join-tables"

export type MultiQuestion = {
  kind: "multi"
  id: string
  topic: string
  prompt: string
  prompt2?: string
  extra?: Extra
  der?: Der
  options: { id: string; text: string; code?: boolean; big?: boolean }[]
  correct: string[]
  explanation: string
}

export type ClozeQuestion = {
  kind: "cloze"
  id: string
  topic: string
  before: string
  after: string
  accepted: string[]
  answerDisplay: string
  explanation: string
}

export type ShortQuestion = {
  kind: "short"
  id: string
  topic: string
  prompt: string
  accepted: string[]
  answerDisplay: string
  explanation: string
}

export type SqlCheck = {
  label: string
  /** at least one of these patterns must match the normalized query */
  any?: RegExp[]
  /** every one of these patterns must match */
  all?: RegExp[]
  weight: number
  comment: string
}

export type SqlQuestion = {
  kind: "sql"
  id: string
  topic: string
  title: string
  prompt: string
  reference: string
  checks: SqlCheck[]
  tip?: string
}

export type TheoryQuestion = MultiQuestion | ClozeQuestion | ShortQuestion
export type Question = TheoryQuestion | SqlQuestion

export type Answer = string[] | string | undefined

export type GradeState = "correct" | "partial" | "incorrect" | "unanswered" | "finished"

export type Grade = {
  state: GradeState
  score: number
  max: number
  fraction: number
  /** sql only */
  rubric?: { label: string; ok: boolean; comment: string }[]
  tooMany?: boolean
}
