// slides/compile.js - Compile all slides into final PPTX
const pptxgen = require('pptxgenjs');

// Create presentation
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';

// Define theme
const theme = {
  primary: "22223b",
  secondary: "4a4e69",
  accent: "9a8c98",
  light: "c9ada7",
  bg: "f2e9e4"
};

// Load and execute all slide modules
const slideCount = 18;
const slideModules = [];

for (let i = 1; i <= slideCount; i++) {
  const num = String(i).padStart(2, '0');
  try {
    const slideModule = require(`./slide-${num}.js`);
    slideModules.push(slideModule);
  } catch (err) {
    console.error(`Error loading slide-${num}.js:`, err.message);
  }
}

// Execute all slides
slideModules.forEach((slideModule, idx) => {
  try {
    slideModule.createSlide(pres, theme);
  } catch (err) {
    console.error(`Error creating slide ${idx + 1}:`, err.message);
  }
});

// Write to file
pres.writeFile({ fileName: './output/HELIX_OS_Overview.pptx' })
  .then(() => {
    console.log('✓ PPTX generated successfully: ./output/HELIX_OS_Overview.pptx');
  })
  .catch((err) => {
    console.error('Error writing PPTX:', err);
  });
