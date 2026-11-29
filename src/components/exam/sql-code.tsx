"use client"

import { useState } from "react"
import { CheckIcon, CopyIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const KW =
  /^(SELECT|FROM|WHERE|AND|OR|NOT|IN|IS|NULL|AS|ON|INNER|LEFT|RIGHT|FULL|OUTER|CROSS|JOIN|GROUP|BY|HAVING|ORDER|ASC|DESC|TOP|WITH|TIES|DISTINCT|CASE|WHEN|THEN|ELSE|END|EXISTS|BETWEEN|LIKE|UNION|ALL|ANY|SOME|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|ALTER|DROP|TABLE|VIEW|FUNCTION|PROCEDURE|RETURNS|RETURN|BEGIN|DECLARE|INT|GO|USE|DATABASE|PRIMARY|KEY|REFERENCES|CHECK|IF|OPTION|MAXRECURSION|NVARCHAR|VARCHAR|DATE|DATETIME2|DECIMAL|PRINT|EXCEPT|OFFSET|FETCH|NEXT|ROWS|ONLY|SINGLE_USER|ROLLBACK|IMMEDIATE|MASTER)$/i
const FN = /^(COUNT|SUM|AVG|MIN|MAX|DATEADD|DATEDIFF|GETDATE|CAST|CONVERT|YEAR|MONTH|DAY|CONCAT|IIF|DB_ID|ISNULL|COALESCE|HOUR)$/i

const TOKEN = /(--[^\n]*|\/\*[\s\S]*?\*\/|N?'(?:[^']|'')*'|\b\d+(?:\.\d+)?\b|@\w+|\b\w+\b|\s+|.)/g

export function highlightSql(src: string) {
  const parts = src.match(TOKEN) ?? []
  return parts.map((t, i) => {
    let cls = ""
    if (t.startsWith("--") || t.startsWith("/*")) cls = "text-muted-foreground italic"
    else if (/^N?'/.test(t)) cls = "text-emerald-700 dark:text-emerald-400"
    else if (/^\d/.test(t)) cls = "text-amber-700 dark:text-amber-400"
    else if (t.startsWith("@")) cls = "text-sky-700 dark:text-sky-400"
    else if (KW.test(t)) cls = "text-violet-700 dark:text-violet-400 font-medium"
    else if (FN.test(t)) cls = "text-sky-700 dark:text-sky-400"
    return cls ? (
      <span key={i} className={cls}>
        {t}
      </span>
    ) : (
      t
    )
  })
}

export function SqlCode({ code, className, label }: { code: string; className?: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className={cn("group relative overflow-hidden rounded-lg border bg-background", className)}>
      {label && (
        <div className="flex items-center justify-between border-b px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
          <span>{label}</span>
        </div>
      )}
      <button
        type="button"
        aria-label="Copiar código"
        onClick={() => {
          navigator.clipboard?.writeText(code).catch(() => {})
          setCopied(true)
          setTimeout(() => setCopied(false), 1400)
        }}
        className={cn(
          "absolute right-2 grid size-7 place-items-center rounded-md border bg-background text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100",
          label ? "top-9" : "top-2"
        )}
      >
        {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
      </button>
      <pre className="overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed">
        <code>{highlightSql(code)}</code>
      </pre>
    </div>
  )
}
