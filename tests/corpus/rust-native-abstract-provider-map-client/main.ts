// Recker's UnifiedAIClient keeps `private providers: Map<AIProvider,
// BaseAIProvider> = new Map()` and is returned from `createAI` as the
// AIClient interface. Providers extend an abstract base whose
// `protected abstract getEnvApiKey()` is called from the base class.
type ProviderName = 'openai' | 'anthropic' | 'local';
interface ChatClient {
  chat(provider: ProviderName, text: string): Promise<string>;
  readonly configured: ProviderName[];
}
abstract class BaseProvider {
  protected abstract getEnvApiKey(): string | undefined;
  abstract label(): string;
  apiKey(): string {
    return this.getEnvApiKey() ?? 'missing';
  }
  async chat(text: string): Promise<string> {
    return `${this.label()}[${this.apiKey()}]: ${text}`;
  }
}
class OpenAIProvider extends BaseProvider {
  protected getEnvApiKey(): string | undefined {
    return 'sk-openai';
  }
  label(): string {
    return 'openai';
  }
}
class LocalProvider extends BaseProvider {
  protected getEnvApiKey(): string | undefined {
    return undefined;
  }
  label(): string {
    return 'local';
  }
}
class UnifiedClient implements ChatClient {
  private providers: Map<ProviderName, BaseProvider> = new Map();
  constructor(names: ProviderName[]) {
    for (const name of names) {
      if (name === 'openai') this.providers.set(name, new OpenAIProvider());
      if (name === 'local') this.providers.set(name, new LocalProvider());
    }
  }
  get configured(): ProviderName[] {
    return [...this.providers.keys()];
  }
  async chat(provider: ProviderName, text: string): Promise<string> {
    const target = this.providers.get(provider);
    if (!target) throw new Error(`provider ${provider} not configured`);
    return target.chat(text);
  }
}
function createClient(names: ProviderName[]): ChatClient {
  return new UnifiedClient(names);
}
async function main(): Promise<void> {
  const client = createClient(['openai', 'local']);
  console.log(client.configured.join(','));
  console.log(await client.chat('openai', 'hi'));
  console.log(await client.chat('local', 'yo'));
  try {
    await client.chat('anthropic', 'x');
  } catch (error) {
    console.log((error as Error).message);
  }
}
main();
