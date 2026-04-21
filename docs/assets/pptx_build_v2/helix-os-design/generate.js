const pptxgen = require('pptxgenjs');
const path = require('path');
const html2pptx = require('./html2pptx.js');

async function createPresentation() {
    const pptx = new pptxgen();
    pptx.layout = 'LAYOUT_16x9';
    pptx.title = 'Helix OS — Design & Architectural Principles';
    pptx.author = 'DSDG OS';
    pptx.subject = 'Unified CDO Operating System for Pharmaceutical Enterprises';

    const slidesDir = path.resolve(__dirname);
    
    const slideFiles = [
        'slide-01-title.html',
        'slide-02-challenge.html',
        'slide-03-vision.html',
        'slide-04-solution.html',
        'slide-05-architecture.html',
        'slide-06-pipeline.html',
        'slide-07-agents.html',
        'slide-08-evidence.html',
        'slide-09-modules.html',
        'slide-10-security.html',
        'slide-11-portfolio.html',
        'slide-12-closing.html'
    ];

    for (const file of slideFiles) {
        const htmlPath = path.join(slidesDir, file);
        console.log(`Processing: ${file}`);
        try {
            await html2pptx(htmlPath, pptx);
            console.log(`  ✓ Success`);
        } catch (err) {
            console.error(`  ✗ Error: ${err.message}`);
            throw err;
        }
    }

    const outputPath = path.join(slidesDir, 'Helix_OS_Design_Principles.pptx');
    await pptx.writeFile({ fileName: outputPath });
    console.log(`\nCreated: ${outputPath}`);
    console.log(`Slides: ${slideFiles.length}`);
}

createPresentation().catch(err => {
    console.error('\nBuild failed:', err.message);
    process.exit(1);
});
