// Recker's parsePlatformInfo: Object.assign into an optional record field
// asserted present (`info.metadata!`) copies the extracted metadata.
interface PlatformInfo {
  provider?: string;
  metadata?: {
    ray?: string;
    pop?: string;
    [key: string]: any;
  };
}
interface Extracted {
  region?: string;
  metadata?: Record<string, any>;
}
function extract(ray: string): Extracted {
  const metadata: Record<string, any> = {};
  metadata.ray = ray;
  metadata.pop = ray.slice(-3);
  return { metadata };
}
function parse(ray: string): PlatformInfo {
  const info: PlatformInfo = {
    metadata: {},
  };
  info.provider = 'cloudflare';
  const extracted = extract(ray);
  if (extracted.metadata) {
    Object.assign(info.metadata!, extracted.metadata);
  }
  return info;
}
const info = parse('8a1b2c-GRU');
console.log(info.provider, info.metadata?.ray, info.metadata?.pop, JSON.stringify(info));
const bare: PlatformInfo = {};
try {
  Object.assign(bare.metadata!, { ray: 'x' });
} catch (error) {
  console.log((error as Error).name, (error as Error).message);
}
