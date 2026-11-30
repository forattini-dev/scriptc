// Recker's plugin manifest infers names with
// `plugin.name && plugin.name !== 'anonymous' ? plugin.name : 'plugin-...'`.
// Function objects carry their JavaScript name: declared names, named
// function expressions, and NamedEvaluation for anonymous functions bound by
// variables, identifier assignments, object-literal properties and defaults.
type Plugin = (client: { id: number }) => void;

function cachePlugin(client: { id: number }): void {
  void client;
}
const retryPlugin: Plugin = (client) => {
  void client;
};
const named = function explicitName(client: { id: number }): void {
  void client;
};
let assigned: Plugin;
assigned = (client) => {
  void client;
};
const registry: { auth: Plugin; 'log-plugin': Plugin } = {
  auth: (client) => void client,
  'log-plugin': function (client) {
    void client;
  },
};
const holder: { later?: Plugin } = {};
holder.later = (client) => void client;
function withDefault(fallback: Plugin = (client) => void client): string {
  return fallback.name;
}
function inferPluginName(plugin: Plugin): string {
  return plugin.name && plugin.name !== 'anonymous' ? plugin.name : 'plugin-generated';
}
const plugins: Plugin[] = [cachePlugin, retryPlugin, named, assigned, registry.auth, registry['log-plugin'], holder.later!];
console.log(plugins.map(inferPluginName).join(' '));
console.log(withDefault(), JSON.stringify([((client: { id: number }) => void client).name]), typeof cachePlugin.name);
const erased: unknown[] = [cachePlugin, retryPlugin];
console.log(erased.map((value) => (value as { name: string }).name).join(','));
