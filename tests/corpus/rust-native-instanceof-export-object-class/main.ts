// Recker's undici transport maps errors with
// `error instanceof undiciErrors.ConnectTimeoutError`, where the classes are
// reached through undici's `errors` export object.
import { errors as undiciErrors, notAClass } from './errors.cjs';

function classify(error: unknown): string {
  if (error instanceof undiciErrors.ConnectTimeoutError) return 'connect';
  if (error instanceof undiciErrors.HeadersTimeoutError) return 'headers';
  if (error instanceof undiciErrors.UndiciError) return 'undici';
  return 'other';
}
const timeout = new undiciErrors.ConnectTimeoutError();
console.log(classify(timeout), classify(new undiciErrors.HeadersTimeoutError('slow')), classify(new Error('x')), classify('text'));
console.log(timeout.name, timeout.code, timeout.message, timeout instanceof Error);
// A non-constructor right-hand side throws JavaScript's TypeError.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
for (const rhs of [notAClass, { plain: true }] as any[]) {
  try {
    console.log({} instanceof rhs);
  } catch (error) {
    console.log((error as Error).name, (error as Error).message);
  }
}
