import { createRequire } from 'module';
const require = createRequire('' + (process.env.PW_FROM || process.env.HOME + "/Developer/2500/node_modules/") + '');
const { chromium } = require('playwright');
const b = await chromium.launch({ channel: 'chrome', headless: true });
const p = await b.newPage();
await p.goto('file://' + process.argv[2]);
await p.addStyleTag({ content: 'header#title-block-header{display:none}' });
await p.pdf({ path: process.argv[3], format: 'A4', printBackground: true, preferCSSPageSize: true });
await b.close();
