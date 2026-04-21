import fs from 'fs';
import path from 'path';

const TARGET_PRD = path.join(process.cwd(), 'docs/PRD.md');
const SOURCE_DIRS = [
  'docs/plans',
  'docs/architecture',
  'docs/product',
  'tasks'
];

interface BlueprintInfo {
  file: string;
  title: string;
  date: string;
  summary: string;
  relPath: string;
}

function getTitle(content: string): string {
  const match = content.match(/^#\s+(.*)/m);
  return match ? match[1].trim() : 'Untitled';
}

function getSummary(content: string): string {
  // Try to find a "Context" or "Introduction" or "Overview" or "Summary" section
  const summaryMatch = content.match(/##\s+(Context|Introduction|Overview|Summary|1\.\s+Introduction\/Overview)([\s\S]*?)(##|\n#|$)/i);
  if (summaryMatch) {
    return summaryMatch[2].trim().split('\n').filter(l => l.trim().length > 0)[0].substring(0, 200).replace(/\|/g, '\\|') + '...';
  }
  // Fallback to the first non-H1 paragraph
  const lines = content.split('\n').filter(l => l.trim().length > 0 && !l.startsWith('#'));
  return lines.length > 0 ? lines[0].substring(0, 200).replace(/\|/g, '\\|') + '...' : 'No summary available.';
}

async function sync() {
  console.log('Scanning for recent blueprints and workflows...');
  
  const blueprints: BlueprintInfo[] = [];
  const now = new Date();
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

  for (const dir of SOURCE_DIRS) {
    const fullDir = path.join(process.cwd(), dir);
    if (!fs.existsSync(fullDir)) continue;

    const files = fs.readdirSync(fullDir).filter(f => f.endsWith('.md'));
    for (const file of files) {
      if (file === 'PRD.md') continue; // Skip the target file itself if it's in a source dir
      
      const filePath = path.join(fullDir, file);
      const stats = fs.statSync(filePath);
      
      // For testing purposes, let's include anything modified in the last 30 days or just all if fewer files
      // but the user said "recent", so 14 days is a good default.
      if (stats.mtime >= fourteenDaysAgo) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const title = getTitle(content);
        const summary = getSummary(content);
        const relPath = path.relative(path.dirname(TARGET_PRD), filePath);
        
        blueprints.push({
          file: file,
          title: title,
          date: stats.mtime.toISOString().split('T')[0],
          summary: summary,
          relPath: relPath
        });
      }
    }
  }

  // Sort by date descending
  blueprints.sort((a, b) => b.date.localeCompare(a.date));

  if (blueprints.length === 0) {
    console.log('No recent blueprints found in the last 14 days.');
    return;
  }

  let table = `## 8. Reference Blueprints & Workflow Catalog (Automated Sync)\n\n`;
  table += `This section is automatically updated with recent design blueprints and workflow documents from the repository.\n\n`;
  table += `| Blueprint / Workflow | Title | Recent Sync Date | Summary |\n`;
  table += `| :--- | :--- | :--- | :--- |\n`;
  
  for (const bp of blueprints) {
    table += `| [${bp.file}](${bp.relPath}) | ${bp.title} | ${bp.date} | ${bp.summary} |\n`;
  }
  table += `\n*Last synced: ${new Date().toLocaleString()}*\n`;

  let prdContent = fs.readFileSync(TARGET_PRD, 'utf-8');
  const sectionHeader = '## 8. Reference Blueprints & Workflow Catalog';
  
  if (prdContent.includes(sectionHeader)) {
    // Replace existing section starting from header until EOF or next major section (if any)
    // Actually, since it's the last section (probably), we can just replace from the header to the end.
    const sections = prdContent.split(sectionHeader);
    prdContent = sections[0] + table;
  } else {
    // Append to end, ensuring there's a separator if needed
    if (!prdContent.endsWith('\n\n')) prdContent += '\n\n';
    prdContent += table;
  }

  fs.writeFileSync(TARGET_PRD, prdContent);
  console.log(`Successfully synced ${blueprints.length} blueprints to ${TARGET_PRD}`);
}

sync().catch(console.error);
