import fs from 'fs';
import path from 'path';

function bumpVersion() {
    const pkgPath = path.join(process.cwd(), 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

    const versionParts = pkg.version.split('.').map(Number);

    // Default to patch bump for Vercel deployment readiness
    versionParts[2] += 1;

    const newVersion = versionParts.join('.');
    pkg.version = newVersion;

    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
    console.log(`✅ Version bumped to: ${newVersion}`);
}

bumpVersion();
// Triggering deployment after linking
// Force sync commit v0.3.3
