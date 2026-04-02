const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';

const theme = {
  primary: "0A0A0A",
  secondary: "1A1A1A",
  accent: "00F0FF",
  light: "E0E0E0",
  bg: "050505"
};

// Slide list
const slides = [
  './slide-01.js',
  './slide-02.js',
  './slide-03.js',
  './slide-04.js',
  './slide-05.js'
];

slides.forEach(file => {
  const slideModule = require(file);
  console.log(`Compiling Slide ${slideModule.slideConfig.index}: ${slideModule.slideConfig.title}`);
  slideModule.createSlide(pres, theme);
});

const outputFileName = 'Helix_OS_Solution_Overview_REDUCTION.pptx';
const outputPath = `./slides/output/${outputFileName}`;

pres.writeFile({ fileName: outputPath }).then(fileName => {
  console.log(`Successfully generated: ${fileName}`);
}).catch(err => {
  console.error(`Error generating PPTX: ${err}`);
  process.exit(1);
});
