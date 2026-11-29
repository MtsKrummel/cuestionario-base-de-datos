import { cn } from "@/lib/utils"
import type { Der, DerAttr, DerEntity, Extra } from "@/lib/types"

/* ---------- TOP WITH TIES ---------- */
const products = [
  [873, "Patch Kit/8 Patches", "2,29"],
  [922, "Road Tire Tube", "3,99"],
  [923, "Touring Tire Tube", "4,99"],
  [921, "Mountain Tire Tube", "4,99"],
  [870, "Water Bottle - 30 oz.", "4,99"],
  [877, "Bike Wash - Dissolver", "7,95"],
  [872, "Road Bottle Cage", "8,99"],
  [874, "Racing Socks, M", "8,99"],
  [875, "Racing Socks, L", "8,99"],
  [712, "AWC Logo Cap", "8,99"],
  [709, "Mountain Bike Socks, M", "9,50"],
  [710, "Mountain Bike Socks, L", "9,50"],
] as const

function TopTiesTable() {
  return (
    <div className="my-4 w-fit max-w-full overflow-x-auto rounded-lg border bg-background">
      <table className="font-mono text-[12.5px]">
        <thead>
          <tr className="border-b text-left text-muted-foreground">
            <th className="w-8 px-3 py-1.5 font-normal" />
            <th className="px-3 py-1.5 font-medium">ProductID</th>
            <th className="px-3 py-1.5 font-medium">Name</th>
            <th className="px-3 py-1.5 text-right font-medium">ListPrice</th>
          </tr>
        </thead>
        <tbody>
          {products.map(([id, name, price], i) => (
            <tr key={id} className="border-b border-border/60 last:border-0">
              <td className="px-3 py-1 text-muted-foreground">{i + 1}</td>
              <td className="px-3 py-1">{id}</td>
              <td className="px-3 py-1 whitespace-nowrap">{name}</td>
              <td className="px-3 py-1 text-right tabular-nums">{price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------- JOIN ---------- */
type Cell = string | number | null
function MiniTable({ title, head, rows, keyCols }: { title: string; head: string[]; rows: Cell[][]; keyCols: number[] }) {
  return (
    <div className="min-w-0 overflow-x-auto rounded-lg border bg-background">
      <div className="border-b px-3 py-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">{title}</div>
      <table className="w-full font-mono text-[12px]">
        <thead>
          <tr className="border-b text-left">
            {head.map((h, i) => (
              <th key={i} className={cn("px-3 py-1 font-medium whitespace-nowrap", keyCols.includes(i) && "text-violet-600 dark:text-violet-400")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border/60 last:border-0">
              {r.map((c, j) => (
                <td key={j} className={cn("px-3 py-1 whitespace-nowrap tabular-nums", c === null && "text-muted-foreground/50", keyCols.includes(j) && c !== null && "bg-violet-500/8")}>
                  {c === null ? "NULL" : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function JoinTables() {
  return (
    <div className="my-4 grid gap-3">
      <div className="grid gap-3 md:grid-cols-2">
        <MiniTable
          title="CLIENTE"
          head={["FirstName", "LastName", "CustomerID"]}
          keyCols={[2]}
          rows={[
            ["Catherine", "Abel", 29485],
            ["Marvin", "Allen", 29508],
            ["Cory", "Booth", 29531],
            ["Christopher", "Beck", 29546],
          ]}
        />
        <MiniTable
          title="FACTURA"
          head={["CustomerID", "SalesOrderID", "TotalDue"]}
          keyCols={[0]}
          rows={[
            [29485, 71782, "43962,79"],
            [29531, 71935, "7330,90"],
            [29546, 71938, "98138,21"],
            [30072, 71776, "87,09"],
            [29485, 71780, "42452,65"],
          ]}
        />
      </div>
      <MiniTable
        title="Resultado · todos los clientes y todas las facturas"
        head={["FirstName", "LastName", "CustomerID", "CustomerID", "SalesOrderID", "TotalDue"]}
        keyCols={[2, 3]}
        rows={[
          ["Catherine", "Abel", 29485, 29485, 71782, "43962,79"],
          ["Catherine", "Abel", 29485, 29485, 71780, "42452,65"],
          ["Marvin", "Allen", 29508, null, null, null],
          ["Cory", "Booth", 29531, 29531, 71935, "7330,90"],
          ["Christopher", "Beck", 29546, 29546, 71938, "98138,21"],
          [null, null, null, 30072, 71776, "87,09"],
        ]}
      />
    </div>
  )
}

export function QuestionExtra({ extra }: { extra: Extra }) {
  if (extra === "top-ties") return <TopTiesTable />
  return <JoinTables />
}

/* ---------- DER (notación de Chen simplificada) ---------- */
function Attr({ a }: { a: DerAttr }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border bg-background px-2.5 py-0.5 text-[12px] leading-5",
        a.multi && "outline outline-1 outline-offset-2 outline-border"
      )}
    >
      <span className={cn(a.key && "underline underline-offset-2", a.partial && "underline decoration-dashed underline-offset-2")}>{a.name}</span>
      {a.composite && <span className="ml-1 text-muted-foreground">({a.composite.join(", ")})</span>}
    </span>
  )
}

function EntityBox({ e, className }: { e: DerEntity; className?: string }) {
  return (
    <div className={cn("w-full max-w-[260px] rounded-lg border bg-background p-1", e.weak && "outline outline-1 outline-offset-2 outline-foreground/30", className)}>
      <div className="rounded-md bg-foreground px-3 py-1.5 text-center text-[12px] font-semibold tracking-wide text-background">{e.name}</div>
      <div className="flex flex-wrap gap-1.5 p-2">
        {e.attrs.map((a) => (
          <Attr key={a.name} a={a} />
        ))}
      </div>
    </div>
  )
}

function Diamond({ label, double }: { label: string; double?: boolean }) {
  return (
    <div className="relative grid size-[84px] shrink-0 place-items-center">
      <div className={cn("absolute inset-[14px] rotate-45 rounded-[4px] border bg-background", double && "outline outline-1 outline-offset-[3px] outline-foreground/30")} />
      <span className="relative text-[11px] font-semibold tracking-wide">{label}</span>
    </div>
  )
}

function Line({ label, vertical }: { label?: string; vertical?: boolean }) {
  return (
    <div className={cn("relative flex items-center justify-center", vertical ? "h-8 w-px bg-border" : "h-px min-w-8 flex-1 bg-border")}>
      {label && <span className="absolute -top-5 rounded bg-muted px-1.5 font-mono text-[11px] text-muted-foreground">{label}</span>}
    </div>
  )
}

function RelAttrs({ attrs }: { attrs?: string[] }) {
  return attrs?.map((a) => (
    <span key={a} className="-mt-1 rounded-full border bg-background px-2.5 py-0.5 text-[12px]">
      {a}
    </span>
  ))
}

function BinaryRow({
  left,
  right,
  rel,
}: {
  left: DerEntity
  right: DerEntity
  rel: { name: string; identifying?: boolean; leftCard: string; rightCard: string; attrs?: string[] }
}) {
  return (
    <div className="flex flex-col items-center gap-2 md:flex-row md:items-center">
      <EntityBox e={left} />
      <div className="flex w-full flex-1 items-center md:w-auto">
        <Line label={rel.leftCard} />
        <div className="flex flex-col items-center">
          <Diamond label={rel.name} double={rel.identifying} />
          <RelAttrs attrs={rel.attrs} />
        </div>
        <Line label={rel.rightCard} />
      </div>
      <EntityBox e={right} />
    </div>
  )
}

function VLine({ label }: { label: string }) {
  return (
    <div className="relative h-9 w-px bg-border">
      <span className="absolute top-1/2 left-2 -translate-y-1/2 rounded bg-muted px-1.5 font-mono text-[11px] text-muted-foreground">{label}</span>
    </div>
  )
}

export function DerDiagram({ der }: { der: Der }) {
  return (
    <figure className="my-4 rounded-xl border border-dashed bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:14px_14px] p-4 sm:p-6">
      {der.kind === "binary" && <BinaryRow left={der.left} right={der.right} rel={der.rel} />}

      {der.kind === "aggregation" && (
        <div className="flex flex-col items-center">
          <div className="relative w-full rounded-xl border-2 border-foreground/40 bg-background/60 p-3 pt-7 sm:p-4 sm:pt-8">
            <span className="absolute top-2 left-3 font-mono text-[11px] font-semibold tracking-wide text-muted-foreground">
              Agregación · {der.name}
            </span>
            <BinaryRow left={der.left} right={der.right} rel={der.inner} />
          </div>
          <VLine label={der.outer.aggCard} />
          <div className="flex flex-col items-center">
            <Diamond label={der.outer.name} />
            <RelAttrs attrs={der.outer.attrs} />
          </div>
          <VLine label={der.outer.entityCard} />
          <EntityBox e={der.entity} />
        </div>
      )}

      {der.kind === "genspec" && (
        <div className="flex flex-col items-center">
          <EntityBox e={der.parent} />
          <div className={cn("h-8", der.total ? "w-[5px] border-x" : "w-px bg-border")} />
          <div className="grid size-8 place-items-center rounded-full border bg-background font-mono text-xs font-semibold">{der.constraint}</div>
          <div className="h-4 w-px bg-border" />
          <div className="h-px w-1/2 bg-border" />
          <div className="grid w-full grid-cols-2 gap-3">
            {der.children.map((c) => (
              <div key={c.name} className="flex flex-col items-center">
                <div className="h-6 w-px bg-border" />
                <span className="mb-1 font-mono text-[11px] text-muted-foreground">⊂</span>
                <EntityBox e={c} />
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">
            Especialización {der.constraint === "d" ? "disjunta" : "solapada"} · participación {der.total ? "total" : "parcial"}
          </p>
        </div>
      )}

      {der.kind === "recursive" && (
        <div className="flex flex-col items-center gap-2 md:flex-row">
          <EntityBox e={der.entity} />
          <div className="flex w-full flex-1 flex-col gap-6 py-4 md:w-auto">
            <Line label={`${der.rel.roles[0]} · ${der.rel.cards[0]}`} />
            <Line label={`${der.rel.roles[1]} · ${der.rel.cards[1]}`} />
          </div>
          <Diamond label={der.rel.name} />
        </div>
      )}
      <figcaption className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
        <span><span className="underline underline-offset-2">clave</span></span>
        <span><span className="underline decoration-dashed underline-offset-2">clave parcial</span></span>
        <span>doble borde = débil / multivaluado / identificador</span>
      </figcaption>
    </figure>
  )
}
