import { execFileSync } from 'node:child_process';
import { Script } from 'node:vm';
import { pathToFileURL } from 'node:url';

const pages = ['index.html', 'tharis-doom-manager-novo (1).html'];
const uiLine = /^\s*[\w$.]+\.(?:textContent|title|hidden|disabled|classList\.toggle|setAttribute|style\.\w+)\s*(?:=|\()/;
const uiFunctions = ['refreshVisualMode', 'mountTraitLayout', 'refreshNewFlag', 'updateCropLabels', 'renderTraitPicker'];
const sensitive = /(?:auth|admin|permission|role|credential|token|session|storage|cookie|fetch|request|import|eval|function\s*\(|innerHTML|outerHTML|insertAdjacent|persist|save|delete|publish|firebase|supabase|libraryCardId|draftId|balance|powerEngine|cost|price|econom|review|approval|https?:|<script|<\/script)/i;

function changedRange(before, after) {
  let start = 0, end = 0;
  while (start < Math.min(before.length, after.length) && before[start] === after[start]) start++;
  while (end < Math.min(before.length, after.length) - start &&
         before.at(-end - 1) === after.at(-end - 1)) end++;
  return [start, before.length - end, after.length - end];
}

// Only a single existing Forge style block or presentation function may change.
export function htmlLevel(before, after) {
  const [start, oldEnd, newEnd] = changedRange(before, after);
  if (before === after || Math.max(oldEnd, newEnd) - start > 1500) return 'N3';
  const oldPart = before.slice(start, oldEnd), newPart = after.slice(start, newEnd);
  const prefix = before.slice(0, start);
  const style = prefix.lastIndexOf('<style');
  if (style > prefix.lastIndexOf('</style>') &&
      /^<style id="td-forge-[\w-]+">/.test(prefix.slice(style)) &&
      !/[<>]|url\s*\(|@import|javascript:|\\|\/\*/i.test(oldPart + newPart)) {
    const left = prefix.slice(prefix.lastIndexOf(';') + 1).split('{').at(-1);
    const prop = /^\s*(?:color|background-color|border-color|font-size|font-weight|letter-spacing|gap|padding|margin|border-radius)\s*:\s*/i;
    const right = after.slice(newEnd).split(/[;}]/)[0];
    const plain = v => /^(?:#[\da-f]{3,8}|-?[\d.]+(?:px|em|rem|%)?)(?:\s+-?[\d.]+(?:px|em|rem|%)?)*$/i.test(v.replace(/!important\s*$/i,'').trim());
    if (prop.test(left) && [oldPart,newPart].every(part => plain(left.replace(prop,'') + part + right))) return 'N1';
    const layout = /^\s*(?:(?:min-|max-)?(?:width|height)|top|right|bottom|left|line-height|row-gap|column-gap|padding-(?:top|bottom|left|right)|margin-(?:top|bottom|left|right))\s*:\s*/i;
    if (layout.test(left) && [oldPart,newPart].every(part => plain(left.replace(layout,'') + part + right))) return 'N2';
    return 'N3';
  }
  for (const name of uiFunctions) {
    const marker = '\nfunction ' + name + '(';
    const pos = before.indexOf(marker);
    if (pos < 0 || pos !== before.lastIndexOf(marker) || start <= before.indexOf('{', pos)) continue;
    const end = before.indexOf('\n}',pos);
    if (end < oldEnd || after.indexOf('\n}',pos) !== end + after.length - before.length) continue;
    const lines = (s,to) => s.slice(s.lastIndexOf('\n',start-1)+1,s.indexOf('\n',to));
    const edits = [lines(before,oldEnd),lines(after,newEnd)];
    if (edits.every(line => uiLine.test(line) && !/[\n{}]|;.+\S|=>/.test(line) && !sensitive.test(line) && !/[\w$]\s*\(/.test(line.replace(/\.(?:toggle|setAttribute)\(/,'.')) && !/\bdata\.[\w$]+\s*=(?!=)/.test(line))) return 'N2';
  }
  return 'N3';
}

export function classify(paths, read) {
  const files = paths.filter(p => !/^docs\/[^\x00-\x1f]+\.(?:md|txt)$/.test(p));
  if (!paths.length) return 'N3';
  if (!files.length) return 'N1';
  if (!files.some(p => pages.includes(p)) || !read) return 'N3';
  const [before, after] = [0,1].map(rev => {
    const html = read(rev,pages[0]);
    if (rev && html !== read(rev,pages[1])) throw Error('HTMLs divergentes');
    return html;
  });
  const scripts = [...after.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  if (!scripts.length) throw Error('Scripts ausentes');
  for (const [,attrs,body] of scripts) {
    if (body.trim() && !attrs.includes('application/json')) new Script(body);
  }
  if (files.length !== 2 || !pages.every(p => files.includes(p)) || before !== read(0,pages[1])) return 'N3';
  return htmlLevel(before,after);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const refs = process.argv.slice(2);
  const git = (...args) => execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024});
  const files = git('diff','--no-renames','--name-only','-z',...refs).split('\0').filter(Boolean);
  const read = (rev,p) => git('show',refs[rev]+':'+p);
  const level = classify(files,read);
  console.log('level='+level);
}
