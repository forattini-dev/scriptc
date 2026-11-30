// Recker's CSV parser declares `processField(...): string` but returns
// `num as any` when parseNumbers is on. The default path (strings) matches
// Node. When the type lie actually happens (`node main.ts numbers`), the
// native string-typed ABI cannot hold the number and throws a TypeError.
function processField(field: string, opts: { trim: boolean; parseNumbers: boolean }): string {
  const value = opts.trim ? field.trim() : field;
  if (opts.parseNumbers) {
    const num = Number(value);
    if (!isNaN(num) && value !== '') {
      return num as any;
    }
  }
  return value;
}
function parseRow(line: string, parseNumbers: boolean): string[] {
  return line.split(',').map((field) => processField(field, { trim: true, parseNumbers }));
}
console.log(JSON.stringify(parseRow(' a , 42 ,b', false)));
if (process.argv[2] === 'numbers') {
  try {
    console.log(JSON.stringify(parseRow('x, 7', true)));
  } catch (error) {
    console.log('numbers', (error as Error).name, (error as Error).message);
  }
}
