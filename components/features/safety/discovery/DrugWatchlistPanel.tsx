"use client"

import { useEffect, useMemo, useState } from "react"
import { BookMarked, CircleDot, Loader2, Plus, Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface MonitoredProduct {
  id: string
  name: string
  activeIngredient?: string
  status: string
}

interface DrugWatchlistPanelProps {
  products: MonitoredProduct[]
  isPVAdmin: boolean
  onProductAdded: () => void
}

type AddState = "idle" | "adding" | "done" | "error"

interface DrugSearchMatch {
  id: string
  name: string
  activeIngredient?: string
  manufacturerName?: string
  source: "watchlist" | "openfda"
  alreadyMonitored: boolean
}

export function DrugWatchlistPanel({ products, isPVAdmin, onProductAdded }: DrugWatchlistPanelProps) {
  const [drugName, setDrugName] = useState("")
  const [activeIngredient, setActiveIngredient] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<DrugSearchMatch[]>([])
  const [searchState, setSearchState] = useState<"idle" | "searching" | "done" | "error">("idle")
  const [addState, setAddState] = useState<AddState>("idle")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const activeProducts = products.filter((p) => p.status === "active")
  const inactiveProducts = products.filter((p) => p.status !== "active")
  const canSearch = isPVAdmin && searchQuery.trim().length >= 2
  const statusLabel = activeProducts.length === 0 ? "Empty" : `${activeProducts.length} active`

  useEffect(() => {
    if (!canSearch) {
      setSearchResults([])
      setSearchState(searchQuery.trim().length === 0 ? "idle" : "done")
      return
    }

    let cancelled = false
    const timeoutId = window.setTimeout(async () => {
      setSearchState("searching")
      setErrorMessage(null)

      try {
        const response = await fetch(`/api/safety/drug-search?q=${encodeURIComponent(searchQuery.trim())}`, {
          credentials: "include",
        })

        if (!response.ok) {
          const payload = (await response.json().catch(() => ({}))) as { error?: string }
          throw new Error(payload.error ?? `Failed to search drugs (${response.status})`)
        }

        const payload = (await response.json()) as { matches?: DrugSearchMatch[] }
        if (!cancelled) {
          setSearchResults(payload.matches ?? [])
          setSearchState("done")
        }
      } catch (error) {
        if (!cancelled) {
          setSearchState("error")
          setSearchResults([])
          setErrorMessage(error instanceof Error ? error.message : "Unexpected error searching drugs.")
        }
      }
    }, 250)

    return () => {
      cancelled = true
      window.clearTimeout(timeoutId)
    }
  }, [canSearch, searchQuery])

  const visibleSearchResults = useMemo(
    () => searchResults.filter((match) => !activeProducts.some((product) => product.name.toLowerCase() === match.name.toLowerCase())),
    [activeProducts, searchResults],
  )

  const handleAddDrug = async (candidate?: Pick<DrugSearchMatch, "name" | "activeIngredient">) => {
    const productName = candidate?.name ?? drugName.trim()
    const ingredientName = candidate?.activeIngredient?.trim() || activeIngredient.trim() || productName
    if (!productName) return

    setAddState("adding")
    setErrorMessage(null)

    try {
      const res = await fetch("/api/safety/config", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "product",
          name: productName,
          activeIngredient: ingredientName,
          status: "active",
        }),
      })

      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(err.error ?? `Failed to add drug (${res.status})`)
      }

      setAddState("done")
      setDrugName("")
      setActiveIngredient("")
  setSearchQuery("")
  setSearchResults([])
      setShowAddForm(false)
      onProductAdded()

      setTimeout(() => setAddState("idle"), 2000)
    } catch (err) {
      setAddState("error")
      setErrorMessage(err instanceof Error ? err.message : "Unexpected error adding drug.")
    }
  }

  return (
    <div className="rounded-[20px] border border-border/60 bg-card/95 p-4 shadow-[0_12px_32px_-28px_rgba(15,23,42,0.18)] dark:bg-card/90">
      <div className="flex items-start justify-between gap-3 border-b border-border/50 pb-3">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
            <BookMarked className="h-3.5 w-3.5" />
            Drug Watchlist
          </div>
        </div>
        <span className="rounded-full border border-border/60 bg-background px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-foreground">
          {statusLabel}
        </span>
      </div>
      {isPVAdmin ? (
        <div className="mt-4 rounded-[16px] border border-border/60 bg-background/80 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search a drug to add to the watchlist"
              className="w-full rounded-[12px] border border-border/60 bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none"
            />
          </div>

          <div className="mt-3 min-h-[2rem]">
            {searchState === "searching" ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Searching connected drug sources…
              </div>
            ) : null}

            {canSearch && searchState === "done" && visibleSearchResults.length > 0 ? (
              <div className="space-y-2">
                {visibleSearchResults.map((match) => (
                  <div
                    key={match.id}
                    className="flex items-center justify-between gap-3 rounded-[14px] border border-border/60 bg-card px-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{match.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.16em] text-muted-foreground">
                        {match.activeIngredient ? <span>{match.activeIngredient}</span> : null}
                        {match.manufacturerName ? <span>{match.manufacturerName}</span> : null}
                        <span>{match.source === "watchlist" ? "existing config" : "OpenFDA"}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddDrug(match)}
                      disabled={addState === "adding" || match.alreadyMonitored}
                      className="shrink-0 rounded-full border border-border/60 bg-background px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-foreground transition enabled:hover:border-foreground/15 enabled:hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {match.alreadyMonitored ? "On watchlist" : "Add"}
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            {canSearch && searchState === "done" && visibleSearchResults.length === 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <p>No exact matches found.</p>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="rounded-full border border-border/60 bg-card px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-foreground transition hover:border-foreground/15 hover:bg-muted"
                >
                  {showAddForm ? "Hide manual entry" : "Add manually"}
                </button>
              </div>
            ) : null}

            {searchState === "error" && !showAddForm ? (
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="rounded-full border border-border/60 bg-card px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-foreground transition hover:border-foreground/15 hover:bg-muted"
              >
                Add manually instead
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      {/* Add drug form */}
      {isPVAdmin && showAddForm && (
        <div className="mt-4 rounded-[16px] border border-border/60 bg-background/80 p-4">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-muted-foreground">
            Add to watchlist
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="wl-drug-name" className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                Drug / brand name <span className="text-rose-500">*</span>
              </label>
              <input
                id="wl-drug-name"
                type="text"
                value={drugName}
                onChange={(e) => setDrugName(e.target.value)}
                placeholder="e.g. Dupilumab"
                className="mt-1.5 w-full rounded-[12px] border border-border/60 bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="wl-active-ingredient" className="text-[10px] font-black uppercase tracking-[0.18em] text-muted-foreground">
                Active ingredient (INN)
              </label>
              <input
                id="wl-active-ingredient"
                type="text"
                value={activeIngredient}
                onChange={(e) => setActiveIngredient(e.target.value)}
                placeholder="e.g. dupilumab"
                className="mt-1.5 w-full rounded-[12px] border border-border/60 bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground/20 focus:outline-none"
              />
            </div>
          </div>

          {errorMessage && (
            <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{errorMessage}</p>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                void handleAddDrug()
              }}
              disabled={addState === "adding" || !drugName.trim()}
              className="flex items-center gap-2 rounded-full border border-primary bg-primary px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground transition enabled:hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {addState === "adding" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              {addState === "adding" ? "Adding…" : "Add to watchlist"}
            </button>
            <button
              type="button"
              onClick={() => { setShowAddForm(false); setErrorMessage(null) }}
              className="rounded-full border border-border/60 bg-background px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-foreground transition hover:border-foreground/15 hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Watchlist */}
      {products.length === 0 ? (
        <div className="mt-4 rounded-[16px] border border-dashed border-border/60 bg-background/40 py-8 text-center">
          <p className="text-sm text-muted-foreground">No drugs on the watchlist yet.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {activeProducts.map((product) => (
            <ProductRow key={product.id} product={product} active />
          ))}
          {inactiveProducts.length > 0 && (
            <>
              <p className="mt-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                Inactive
              </p>
              {inactiveProducts.map((product) => (
                <ProductRow key={product.id} product={product} active={false} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function ProductRow({ product, active }: { product: MonitoredProduct; active: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-[16px] border px-4 py-3",
        active
          ? "border-border/60 bg-background/70"
          : "border-dashed border-border/60 bg-transparent opacity-60",
      )}
    >
      <div className="flex items-center gap-3">
        <CircleDot
          className={cn(
            "h-3.5 w-3.5 shrink-0",
            active ? "text-emerald-500" : "text-muted-foreground",
          )}
        />
        <div>
          <p className="text-sm font-semibold text-foreground">{product.name}</p>
          {product.activeIngredient && (
            <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {product.activeIngredient}
            </p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.2em]",
            active
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300"
              : "bg-muted text-muted-foreground",
          )}
        >
          {active ? "Monitored" : "Inactive"}
        </span>
      </div>
    </div>
  )
}
