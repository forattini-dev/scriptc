declare module 'scriptc-missing-optional' {
  namespace Client {
    interface ConnectOptions { host: string; port?: number }
  }
  class Client {
    static version: string;
    connect(options: Client.ConnectOptions): Promise<void>;
  }
  export = Client;
}
