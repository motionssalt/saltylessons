import {bundle} from '@remotion/bundler';
import {selectComposition, renderMedia, renderStill} from '@remotion/renderer';
import {mkdir} from 'node:fs/promises';
await mkdir('out',{recursive:true});
const browser=process.env.CHROME_BIN?{browserExecutable:process.env.CHROME_BIN}:{};
const serveUrl=await bundle({entryPoint:'engine/round6-showcase.jsx'});
const composition=await selectComposition({serveUrl,id:'Round6Showcase',...browser});
await renderStill({serveUrl, composition, frame:12, output:'out/round6-motion-showcase.png',...browser});
await renderMedia({serveUrl,composition,...browser,codec:'h264',outputLocation:'out/round6-motion-showcase.mp4',concurrency:4});
