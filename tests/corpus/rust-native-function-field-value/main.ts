// A class field initialized with an arrow function is read as a value and
// stored in a middleware chain, then composed with reduceRight.
type Request = { path: string; trace: string[] };
type Next = (req: Request) => Promise<string>;
type Middleware = (req: Request, next: Next) => Promise<string>;

class Client {
  private middlewares: Middleware[] = [];
  private hooks: { before: ((req: Request) => void)[] } = { before: [] };

  private hooksMiddleware: Middleware = async (req, next) => {
    for (const hook of this.hooks.before) hook(req);
    req.trace.push("hooks");
    return next(req);
  };

  use(middleware: Middleware): this {
    this.middlewares.push(middleware);
    return this;
  }

  before(hook: (req: Request) => void): this {
    this.hooks.before.push(hook);
    return this;
  }

  compose(): Next {
    const chain = [...this.middlewares];
    const transport = async (req: Request): Promise<string> => `${req.path} via ${req.trace.join(">")}`;
    if (this.hooks.before.length > 0) {
      chain.unshift(this.hooksMiddleware);
    }
    if (chain.length === 0) return transport;
    return chain.reduceRight<Next>((next, middleware) => (req) => middleware(req, next), transport);
  }
}

type Progress = { done: number; total: number };

class Download {
  private progressCallback?: (progress: Progress) => void;
  private hooks: { onProgress?: (done: number) => void } = {};

  onProgress(callback: (progress: Progress) => void): this {
    this.progressCallback = callback;
    return this;
  }

  run(total: number): void {
    if (this.progressCallback) {
      this.hooks.onProgress = (done) => {
        this.progressCallback!({ done, total });
      };
    }
    for (let done = 1; done <= total; done++) {
      this.hooks.onProgress?.(done);
    }
  }
}

async function main(): Promise<void> {
  new Download().run(2);
  new Download().onProgress((p) => console.log(`progress ${p.done}/${p.total}`)).run(3);
  const bare = new Client();
  console.log(await bare.compose()({ path: "/bare", trace: [] }));
  const client = new Client()
    .use(async (req, next) => {
      req.trace.push("auth");
      return next(req);
    })
    .before((req) => req.trace.push("before"));
  console.log(await client.compose()({ path: "/items", trace: [] }));
}

main();
