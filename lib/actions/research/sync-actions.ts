"use server"

import { db } from "@/lib/db"
import { ResearchNotebook, WikiSection, FindingCard } from "@/types/research"
import fs from "fs/promises"
import path from "path"
import { revalidatePath } from "next/cache"

/**
 * Synchronizes a Research Notebook to the local filesystem as a "Knowledge Vault".
 * This enables LLM agents to interact with the vault via standard file tools.
 */
export async function syncNotebookToFilesystem(notebookId: string) {
  try {
    // 1. Fetch complete notebook state from DB
    const [notebookRows] = await db.query("SELECT * FROM research_notebooks WHERE id = ?", [notebookId]) as any[]
    if (!notebookRows) return { success: false, error: "Notebook not found" }

    const [findingRows, wikiRows] = await Promise.all([
      db.query("SELECT * FROM research_findings WHERE notebook_id = ?", [notebookId]) as Promise<any[]>,
      db.query("SELECT * FROM research_wiki_sections WHERE notebook_id = ?", [notebookId]) as Promise<any[]>
    ])

    const vaultRoot = path.join(process.cwd(), ".knowledge", "vaults", notebookId)
    const wikiDir = path.join(vaultRoot, "wiki")
    const sourcesDir = path.join(vaultRoot, "sources")

    // 2. Prepare directories
    await fs.mkdir(wikiDir, { recursive: true })
    await fs.mkdir(sourcesDir, { recursive: true })

    // 3. Write Manifest (Mission & Intent)
    const missionSection = wikiRows.find(s => s.title.toLowerCase() === 'research mission');
    const intent = missionSection?.content || notebookRows.intent_manifest || "General Purpose Research";

    const manifest = {
      id: notebookId,
      name: notebookRows.name,
      description: notebookRows.description,
      intent,
      lastSync: new Date().toISOString(),
      stats: {
        sources: findingRows.length,
        sections: wikiRows.length
      }
    }
    await fs.writeFile(path.join(vaultRoot, "manifest.json"), JSON.stringify(manifest, null, 2))
    await fs.writeFile(path.join(vaultRoot, "README.md"), 
      `# ${notebookRows.name}\n\n` +
      `> ${notebookRows.description || 'No description provided.'}\n\n` +
      `## Research Mission\n${intent}\n\n` +
      `--- \n*Generated on ${new Date().toLocaleString()} by Helix OS Library Agent*`
    )

    // 4. Write Wiki Sections as Markdown
    for (const section of wikiRows) {
      const fileName = `${section.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.md`
      const content = 
        `# ${section.title}\n\n` +
        `> **Synthesis Type:** ${section.synthesis_type || 'General'}\n` +
        `> **Confidence Score:** ${section.confidence_score}%\n` +
        `> **Agent ID:** ${section.agent_id || 'Uknown'}\n\n` +
        `${section.content}\n\n` +
        `## Grounding Nodes\n` +
        `${(section.source_ids ? section.source_ids.split(',') : []).map((id: string) => `- [[sources/${id}]]`).join('\n')}`

      await fs.writeFile(path.join(wikiDir, fileName), content)
    }

    // 5. Write Sources Index (CSV & MD)
    let sourcesCsv = "ID,Title,Type,Year,Source,URL\n"
    for (const f of findingRows) {
      sourcesCsv += `${f.id},"${f.title.replace(/"/g, '""')}",${f.type},${f.year},"${f.source.replace(/"/g, '""')}",${f.url || ''}\n`
      
      // Individual source files for agent crawling
      const sourceContent = 
        `# ${f.title}\n\n` +
        `## Metadata\n` +
        `- **Source:** ${f.source}\n` +
        `- **Year:** ${f.year}\n` +
        `- **Type:** ${f.type}\n` +
        `- **URL:** ${f.url || 'N/A'}\n\n` +
        `## Findings Summary\n${f.findings || 'No findings recorded.'}\n\n` +
        `## Entities Recognized\n${(f.entities ? JSON.parse(f.entities) : []).map((e: string) => `- ${e}`).join('\n')}`

      await fs.writeFile(path.join(sourcesDir, `${f.id}.md`), sourceContent)
    }
    await fs.writeFile(path.join(vaultRoot, "sources.csv"), sourcesCsv)

    console.log(`[VAULT] Synchronized notebook ${notebookId} to ${vaultRoot}`)
    return { success: true, path: vaultRoot }
  } catch (e: any) {
    console.error("[VAULT] Sync failed:", e)
    return { success: false, error: e.message }
  }
}
