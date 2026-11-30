import { createServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Readable } from 'node:stream';

execFileSync(process.execPath, ['scripts/build.mjs']);
const { default: worker } = await import('../dist/server/index.js');
const sqlite = new DatabaseSync(':memory:');
for (const file of readdirSync('drizzle').filter(name => name.endsWith('.sql')).sort()) {
  sqlite.exec(readFileSync('drizzle/' + file, 'utf8'));
}
const DB = {
  prepare(sql) {
    const statement = sqlite.prepare(sql);
    return { bind(...values) {
      return { run: async () => ({meta:statement.run(...values)}), first: async () => statement.get(...values), all: async () => ({results:statement.all(...values)}) };
    }};
  },
};
const port = Number(process.env.PORT || 4173);
const email = 'preview@example.invalid';
createServer(async (req,res) => {
  const headers = {...req.headers, 'oai-authenticated-user-email':email,'oai-authenticated-user-id':'preview-only'};
  const options = { method:req.method,headers };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    options.body = Readable.toWeb(req);
    options.duplex = 'half';
  }
  try {
    const response = await worker.fetch(new Request('http://localhost:' + port + req.url,options),{DB,MADE_STAFF_EMAIL:email});
    res.writeHead(response.status,Object.fromEntries(response.headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    res.writeHead(500).end('Preview request failed.');
  }
}).listen(port,'0.0.0.0');
