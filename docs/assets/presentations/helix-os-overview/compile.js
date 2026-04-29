// slides/compile.js
const pptxgen = require('pptxgenjs');
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9';
pres.author = 'Helix OS';
pres.title = 'Helix OS — Decision-Intelligence OS Overview';

const theme = {
  primary: "03045e",
  secondary: "0077b6",
  accent: "90e0ef",
  light: "caf0f8",
  bg: "caf0f8"
};

const slide01 = require('./slide-01.js');
slide01.createSlide(pres, theme);

pres.writeFile({ fileName: './output/helix-os-overview.pptx' })
  .then(() => console.log('✅ Created: slides/output/helix-os-overview.pptx'))
  .catch(err => console.error('❌ Error:', err));