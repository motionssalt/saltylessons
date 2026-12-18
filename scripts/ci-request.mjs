import {readFile,appendFile} from 'node:fs/promises';
import {inputs} from './inputs.mjs';
const req=process.env.GITHUB_EVENT_NAME==='workflow_dispatch'?{lesson:process.env.LESSON,format:process.env.FORMAT,quality:process.env.QUALITY}:JSON.parse(await readFile('.ci/render-request.json','utf8'));
inputs(req.lesson,req.format,req.quality);
const tag=req.tag??'';if(tag&&!/^[a-z0-9][a-z0-9._-]{2,60}$/.test(tag))throw Error(`Bad release tag: ${tag}`);
await appendFile(process.env.GITHUB_OUTPUT,`lesson=${req.lesson}\nformat=${req.format}\nquality=${req.quality}\ntag=${tag}\n`);
