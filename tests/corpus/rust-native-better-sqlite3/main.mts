// @rust-only
// better-sqlite3 is a C++ addon that scriptc provides natively on its SQLite.
// expected.stdout was recorded from Node 24.15.0 with the official
// better-sqlite3 12.8.0 prebuilt addon (the corpus cannot ship the addon).
async function main(): Promise<void> {
  const Database = (await import('better-sqlite3')).default as new (...args: any[]) => any;
  const db = new Database(':memory:');
  console.log('open', db.open, db.memory, db.inTransaction, db.name);
  db.exec('CREATE TABLE pages (id INTEGER PRIMARY KEY, url TEXT NOT NULL, status INTEGER, body BLOB)');
  const insert = db.prepare('INSERT INTO pages (url, status, body) VALUES (?, ?, ?)');
  console.log('insert', JSON.stringify(insert.run('https://a.test/', 200, Buffer.from('hi'))), insert.source, insert.reader);
  const insertMany = db.transaction((rows: Array<[string, number]>) => {
    for (const [url, status] of rows) insert.run(url, status, null);
    return rows.length;
  });
  console.log('many', insertMany([['https://b.test/', 404], ['https://c.test/', 301]]), db.inTransaction);
  const failing = db.transaction(() => { insert.run('https://d.test/', 500, null); throw new Error('rollback me'); });
  try { failing(); } catch (error) { console.log('rolled back', (error as Error).message); }
  const byStatus = db.prepare('SELECT url, status FROM pages WHERE status >= @min ORDER BY id');
  console.log('all', JSON.stringify(byStatus.all({ min: 300 })));
  const one = db.prepare('SELECT url, body FROM pages WHERE id = ?').get(1);
  console.log('get', one.url, Buffer.isBuffer(one.body), String(one.body));
  console.log('missing', db.prepare('SELECT 1 FROM pages WHERE id = ?').get(99));
  console.log('count', db.prepare('SELECT COUNT(*) AS n FROM pages').get().n);
  console.log('pragma', db.pragma('user_version', { simple: true }), JSON.stringify(db.pragma('table_info(pages)').map((c: any) => c.name)));
  try { insert.run('https://e.test/', true, null); } catch (error) { console.log((error as Error).name, (error as Error).message); }
  db.close();
  console.log('closed', db.open);
}
void main();
