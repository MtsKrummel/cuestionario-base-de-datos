"use client"

import { useEffect, useState } from "react"
import { DatabaseIcon, MoonIcon, SunIcon } from "lucide-react"

function ThemeToggle() {
  const [dark, setDark] = useState(false)
  // El tema lo fija un script inline antes de hidratar; se lee después del montaje.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), [])
  const toggle = () => {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
    try {
      localStorage.setItem("theme", next ? "dark" : "light")
    } catch {}
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar tema"
      className="grid size-8 place-items-center rounded-md border bg-background text-muted-foreground transition-colors hover:text-foreground"
    >
      {dark ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
    </button>
  )
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <div className="ml-auto flex items-center gap-1">
          <a href="#q-1" className="hidden rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground sm:block">
            Examen
          </a>
          <a href="#flashcards" className="rounded-md px-2.5 py-1.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground">
            Flashcards
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
