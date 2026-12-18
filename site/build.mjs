// Build template
import {readFile,writeFile} from 'node:fs/promises';
const template=await readFile(new URL('./template.md',import.meta.url),'utf8');
if(template.split('{{LESSON_JSON}}').length!==2)throw Error('Prompt template must have exactly one insertion point');
await writeFile(new URL('./template.generated.mjs',import.meta.url),`export default ${JSON.stringify(template)};\n`);
