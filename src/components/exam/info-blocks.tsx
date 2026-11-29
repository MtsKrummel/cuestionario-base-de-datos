"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ChevronDownIcon, DatabaseIcon, InfoIcon, KeyRoundIcon, LinkIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { dbScript, schema } from "@/data/schema"
import { SqlCode } from "./sql-code"

function InfoShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 md:grid-cols-[150px_minmax(0,1fr)]">
      <aside className="flex h-fit items-center gap-2 rounded-lg border bg-background px-3 py-2.5 text-[12px] font-medium">
        <InfoIcon className="size-3.5 text-muted-foreground" /> Información
      </aside>
      <div className="rounded-xl border bg-card px-5 py-5 text-[15px]">
        <p className="mb-4 font-medium">{title}</p>
        {children}
      </div>
    </section>
  )
}

export function InfoBlocks() {
  const [open, setOpen] = useState(false)
  return (
    <div className="space-y-6">
      <InfoShell title="Correr el script que se encuentra a continuación en el SSMS para crear la Base de Datos a partir de la cual se realizarán las consultas correspondientes a las consignas del examen.">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-lg border bg-background px-4 py-3 text-left text-[13px] transition-colors hover:bg-muted/50"
        >
          <span className="flex items-center gap-2">
            <DatabaseIcon className="size-4 text-muted-foreground" />
            <span className="font-mono">ClinicaVeterinaria_Parcial2.sql</span>
            <span className="hidden text-muted-foreground sm:inline">· 7 tablas · 75 consultas</span>
          </span>
          <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <SqlCode code={dbScript} className="mt-3 max-h-[480px] overflow-y-auto" />
            </motion.div>
          )}
        </AnimatePresence>
      </InfoShell>

      <InfoShell title="El siguiente MR pertenece a la Base de Datos creada anteriormente. Se brinda como ayuda para resolver las consignas.">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {schema.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="overflow-hidden rounded-lg border bg-background"
            >
              <div className="border-b bg-muted/40 px-3 py-2 font-mono text-[12.5px] font-semibold">{t.name}</div>
              <ul className="divide-y divide-border/60">
                {t.cols.map((c) => (
                  <li key={c.name} className="flex items-center gap-2 px-3 py-1.5 font-mono text-[12px]">
                    <span className="flex w-8 shrink-0 gap-0.5">
                      {c.pk && <KeyRoundIcon className="size-3 text-amber-600 dark:text-amber-400" aria-label="PK" />}
                      {c.fk && <LinkIcon className="size-3 text-sky-600 dark:text-sky-400" aria-label="FK" />}
                    </span>
                    <span className={cn(c.pk && "font-semibold")}>{c.name}</span>
                    <span className="ml-auto truncate text-[11px] text-muted-foreground">
                      {c.fk ? `→ ${c.fk}` : c.type}
                      {c.nullable && " ?"}
                    </span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
        <p className="mt-3 text-[12px] text-muted-foreground">
          <KeyRoundIcon className="mr-1 inline size-3" />PK · <LinkIcon className="mx-1 inline size-3" />FK · ? admite NULL · estado ∈ {"{"}
          &apos;Programada&apos;, &apos;Realizada&apos;, &apos;Cancelada&apos;{"}"}
        </p>
      </InfoShell>
    </div>
  )
}
