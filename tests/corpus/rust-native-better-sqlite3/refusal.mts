// @rust-only
// Documented better-sqlite3 members outside the native port throw JSR1031.
async function main(): Promise<void> {
  const Database = (await import('better-sqlite3')).default as new (...args: any[]) => any;
  const db = new Database(':memory:');
  try {
    db.function('twice', (value: number) => value * 2);
  } catch (error) {
    console.log((error as Error & { code?: string }).code, (error as Error).message);
  }
  db.close();
  try {
    db.prepare('SELECT 1');
  } catch (error) {
    console.log((error as Error).name, (error as Error).message);
  }
}
void main();
