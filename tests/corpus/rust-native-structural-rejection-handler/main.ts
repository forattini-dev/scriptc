// Rejection and catch handlers annotated with a structural type receive an
// Error instance (`(error: { code?: string }) => ...`); TypeScript allows it
// and Node reads the fields from the Error object.
import { readFile } from 'node:fs/promises'

class CodedError extends Error {
  code = 'E_CODED'
}

async function failing(kind: string): Promise<string> {
  if (kind === 'coded') throw new CodedError('coded failure')
  if (kind === 'plain') throw new Error('plain failure')
  return 'ok'
}

async function main(): Promise<void> {
  await failing('coded').then(
    (value) => console.log('value', value),
    (error: { code?: string; message: string }) => console.log('coded', error.code, error.message),
  )
  await failing('plain').catch((error: { code?: string; message?: string }) =>
    console.log('plain', error.code, error.message),
  )
  await readFile('/definitely/missing/file').catch((error: { code?: string }) =>
    console.log('fs', error.code),
  )
  console.log(await failing('none'))
}
void main()
