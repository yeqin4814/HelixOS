export function scrollToSafetyMainPanel() {
  if (typeof window === "undefined") return
  const panel = window.document.getElementById("safety-main-panel")
  if (typeof panel?.scrollIntoView !== "function") return
  panel.scrollIntoView({ behavior: "smooth", block: "start" })
}

export function scrollToSafetyCommandBar() {
  if (typeof window === "undefined") return
  const commandBar = window.document.getElementById("safety-command-bar")
  if (typeof commandBar?.scrollIntoView !== "function") return
  commandBar.scrollIntoView({ behavior: "smooth", block: "end" })
}
