// raffel's MCP docs server: prompt handlers destructure their
// `Record<string, string>` arguments (`handler: async ({ topic }) => ...`).
interface PromptRegistration<TArgs extends Record<string, string> = Record<string, string>> {
  name: string
  handler: (args: TArgs) => Promise<{ text: string }> | { text: string }
}

const prompts = new Map<string, PromptRegistration>()
function prompt(registration: PromptRegistration): void {
  prompts.set(registration.name, registration)
}

prompt({
  name: 'explain',
  handler: async ({ topic }) => ({ text: `Explain "${topic}" clearly.` }),
})
prompt({
  name: 'summarize',
  handler: ({ section, depth, ...rest }) => ({
    text: `Summarize ${section} at ${depth} (${Object.keys(rest).join(',') || 'no extras'})`,
  }),
})

async function main(): Promise<void> {
  const explain = prompts.get('explain')!
  console.log((await explain.handler({ topic: 'routing' })).text)
  const summarize = prompts.get('summarize')!
  console.log((await summarize.handler({ section: 'intro', depth: 'short', tone: 'dry' })).text)
  console.log((await summarize.handler({ section: 'api', depth: 'full' })).text)
}
void main()
