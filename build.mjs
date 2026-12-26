// Puts the documents and the code into one index.html, and refreshes the list in README.md.
// Run: node build.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const groupOf = n => n === 1 ? 'Before you start' : n <= 8 ? 'Old ciphers and first ideas' : n <= 11 ? 'Fingerprints and checks' : n <= 14 ? 'One shared key' : n <= 18 ? 'Two keys' : 'All together, and next';

const escape = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = s => s.split(/(`[^`]+`)/).map(part => part.startsWith('`')
  ? `<code>${escape(part.slice(1, -1))}</code>`
  : escape(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')).join('');

// Understands only the Markdown used in docs/.
function toHtml(markdown) {
  return markdown.trim().split(/\n\s*\n/).map(block => {
    const lines = block.split('\n');
    if (/^<\/?(details|summary)/.test(block)) return block;
    const heading = block.match(/^(#+) (.*)$/);
    if (heading) return `<h${heading[1].length}>${inline(heading[2])}</h${heading[1].length}>`;
    if (/^\d+\. /.test(block)) return `<ol>${lines.map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    if (block.startsWith('- ')) return `<ul>${lines.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (block.startsWith('|')) {
      const [head, , ...rows] = lines.map(l => l.split('|').slice(1, -1).map(c => inline(c.trim())));
      const tr = (cells, tag) => `<tr>${cells.map(c => `<${tag}>${c}</${tag}>`).join('')}</tr>`;
      return `<table>${tr(head, 'th')}${rows.map(r => tr(r, 'td')).join('')}</table>`;
    }
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('\n');
}

const methods = readdirSync(new URL('docs/', import.meta.url)).filter(f => f.endsWith('.md')).sort().map(file => {
  const markdown = read(`docs/${file}`);
  const [title, summary] = markdown.trim().split(/\n\s*\n/);
  return { file, id: file.slice(3, -3), title: title.slice(2), summary: summary.trim(), group: groupOf(parseInt(file)), html: toHtml(markdown) };
});

const ciphers = read('src/ciphers.js'), names = [...ciphers.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]);
const code = `const C = (() => {\n${ciphers.replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})();\n`
  + read('src/demos.js').replace(/^import .*\n/, '').replace(/^export /gm, '');
const data = JSON.stringify(methods.map(({ file, ...m }) => m)).replace(/</g, '\\u003c');
writeFileSync(new URL('index.html', import.meta.url), read('src/page.html').replace('/*CODE*/', () => code).replace('/*METHODS*/', () => data));

const groups = [...new Set(methods.map(m => m.group))];
const list = groups.map(g => `### ${g}\n\n| Method | In one line |\n|---|---|\n${methods.filter(m => m.group === g).map(m => `| [${m.title}](docs/${m.file}) | ${m.summary} |`).join('\n')}`).join('\n\n');
writeFileSync(new URL('README.md', import.meta.url), read('README.md').replace(/(<!-- list -->)[\s\S]*(<!-- \/list -->)/, (_, a, b) => `${a}\n\n${list}\n\n${b}`));
console.log(`Built index.html with ${methods.length} methods.`);
