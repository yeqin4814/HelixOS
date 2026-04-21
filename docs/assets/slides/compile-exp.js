const pptxgen = require('pptxgenjs');
const path = require('path');
const fs = require('fs');

async function generateExpansionDeck() {
    let pres = new pptxgen();
    pres.layout = 'LAYOUT_16x9';
    pres.author = 'Helix OS Agentic Architect';
    pres.company = 'Helix OS';
    pres.title = 'Helix OS: Expansion Deep-Dive';

    const slidesDir = __dirname;
    const artifactsDir = '/Users/nan/.gemini/antigravity/brain/bd1f5de1-3768-4d94-8214-a4706b1bbbe6';

    // Helper to resolve paths
    const resolvePath = (p) => p.startsWith('./') ? path.join(artifactsDir, p.slice(2)) : p;

    // Slide 1: Cover
    const s1Data = require('./slide-exp-01');
    let slide1 = pres.addSlide();
    slide1.background = { color: '0A0A0A' };
    slide1.addText(s1Data.title, { x: 0.5, y: 3.5, w: '90%', h: 1.0, fontSize: 44, color: 'FFFFFF', bold: true, align: 'center' });
    slide1.addText(s1Data.subtitle, { x: 0.5, y: 4.8, w: '90%', h: 0.5, fontSize: 24, color: '00E5FF', align: 'center' });
    slide1.addNotes(s1Data.notes);

    // Slide 2: Architecture
    const s2Data = require('./slide-exp-02');
    let slide2 = pres.addSlide();
    slide2.background = { color: '0A0A0A' };
    slide2.addImage({ path: resolvePath(s2Data.image), x: 0, y: 0, w: '65%', h: '100%' });
    slide2.addText(s2Data.header, { x: '68%', y: 0.5, w: '30%', h: 1.0, fontSize: 32, fontFace: 'Helvetica', color: '00E5FF', bold: true });
    slide2.addText(s2Data.bullets.join('\n\n'), { x: '68%', y: 1.8, w: '30%', h: 5.0, fontSize: 16, color: 'CCCCCC', bullet: true });
    slide2.addNotes(s2Data.notes);

    // Slide 3: Orchestration
    const s3Data = require('./slide-exp-03');
    let slide3 = pres.addSlide();
    slide3.background = { color: '0A0A0A' };
    slide3.addImage({ path: resolvePath(s3Data.image), x: '35%', y: 0, w: '65%', h: '100%' });
    slide3.addText(s3Data.header, { x: 0.5, y: 0.5, w: '30%', h: 1.0, fontSize: 32, color: '00E5FF', bold: true });
    slide3.addText(s3Data.bullets.join('\n\n'), { x: 0.5, y: 1.8, w: '30%', h: 5.0, fontSize: 16, color: 'CCCCCC', bullet: true });
    slide3.addNotes(s3Data.notes);

    // Slide 4: Modules
    const s4Data = require('./slide-exp-04');
    let slide4 = pres.addSlide();
    slide4.background = { color: '0A0A0A' };
    slide4.addImage({ path: resolvePath(s4Data.image), x: 0, y: 0, w: '65%', h: '100%' });
    slide4.addText(s4Data.header, { x: '68%', y: 0.5, w: '30%', h: 1.0, fontSize: 32, color: '00E5FF', bold: true });
    slide4.addText(s4Data.bullets.join('\n\n'), { x: '68%', y: 1.8, w: '30%', h: 5.0, fontSize: 16, color: 'CCCCCC', bullet: true });
    slide4.addNotes(s4Data.notes);

    // Slide 5: Scientist
    const s5Data = require('./slide-exp-05');
    let slide5 = pres.addSlide();
    slide5.background = { color: '0A0A0A' };
    slide5.addImage({ path: resolvePath(s5Data.image), x: '35%', y: 0, w: '65%', h: '100%' });
    slide5.addText(s5Data.header, { x: 0.5, y: 0.5, w: '30%', h: 1.0, fontSize: 32, color: '00E5FF', bold: true });
    slide5.addText(s5Data.bullets.join('\n\n'), { x: 0.5, y: 1.8, w: '30%', h: 5.0, fontSize: 16, color: 'CCCCCC', bullet: true });
    slide5.addNotes(s5Data.notes);

    // Slide 6: Governance
    const s6Data = require('./slide-exp-06');
    let slide6 = pres.addSlide();
    slide6.background = { color: '0A0A0A' };
    slide6.addImage({ path: resolvePath(s6Data.image), x: 0, y: 0, w: '65%', h: '100%' });
    slide6.addText(s6Data.header, { x: '68%', y: 0.5, w: '30%', h: 1.0, fontSize: 32, color: '00E5FF', bold: true });
    slide6.addText(s6Data.bullets.join('\n\n'), { x: '68%', y: 1.8, w: '30%', h: 5.0, fontSize: 16, color: 'CCCCCC', bullet: true });
    slide6.addNotes(s6Data.notes);

    // Slide 7: Competitive Matrix
    const s7Data = require('./slide-exp-07');
    let slide7 = pres.addSlide();
    slide7.background = { color: '0A0A0A' };
    slide7.addImage({ path: resolvePath(s7Data.image), x: '35%', y: 0, w: '65%', h: '100%' });
    slide7.addText(s7Data.header, { x: 0.5, y: 0.5, w: '30%', h: 1.0, fontSize: 32, color: '00E5FF', bold: true });
    slide7.addText(s7Data.bullets.join('\n\n'), { x: 0.5, y: 1.8, w: '30%', h: 5.0, fontSize: 16, color: 'CCCCCC', bullet: true });
    slide7.addNotes(s7Data.notes);

    const outputPath = path.join(__dirname, 'output', 'Helix_OS_Solution_Overview_EXPANSION.pptx');
    
    pres.writeFile({ fileName: outputPath })
        .then(fileName => {
            console.log(`EXPANSION Deck (v2) Created: ${fileName}`);
        })
        .catch(err => {
            console.error('Error generating deck:', err);
        });
}

generateExpansionDeck();
