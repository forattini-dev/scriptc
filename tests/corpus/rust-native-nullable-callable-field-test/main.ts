// Recker's FTP client: `this.socketFactory ? this.socketFactory() : new Socket()`
// tests a nullable function field's truthiness before calling it.
class Socket {
  label: string;
  constructor(label = 'default') {
    this.label = label;
  }
}
interface Config {
  _socketFactory?: () => Socket;
}
class Client {
  private socketFactory: (() => Socket) | null;
  constructor(config: Config) {
    this.socketFactory = config._socketFactory ?? null;
  }
  createSocket(): Socket {
    return this.socketFactory ? this.socketFactory() : new Socket();
  }
  describe(): string {
    if (!this.socketFactory) return 'no factory';
    let tries = 0;
    while (tries < 2 && this.socketFactory !== null) tries += 1;
    return `factory x${tries}`;
  }
}
const plain = new Client({});
const mocked = new Client({ _socketFactory: () => new Socket('mock') });
console.log(plain.createSocket().label, mocked.createSocket().label);
console.log(plain.describe(), mocked.describe());
