import { Router } from './router.mjs';
async function main(): Promise<void> {
  const router = new Router();
  const first = router.navigate('/a');
  console.log('during', router.isNavigating);
  const result = await first;
  console.log(result.success, result.path, router.isNavigating);
}
void main();
