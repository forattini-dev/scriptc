// raffel's CLI: a returned object literal carries a local declared without
// an initializer (`let config;`) and assigned before the return.
interface Config {
  port: number;
  host: string;
}
interface Loaded {
  config: Config;
  name: string;
}
function load(useDefault: boolean): Loaded {
  let config;
  if (useDefault) {
    config = { port: 8080, host: "localhost" };
  } else {
    config = { port: 9090, host: "0.0.0.0" };
  }
  const name = useDefault ? "default" : "custom";
  return { config, name };
}
const a = load(true);
const b = load(false);
console.log(a.config.port, a.config.host, a.name, b.config.port, b.name);
