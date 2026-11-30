'use strict';
// undici's EnvHttpProxyAgent closes its agents with
// `return Promise.all([a.close(), !b[kClosed] && b.close(), ...])` from an
// erased method: entries mix native promises and `false`.
const kClose = Symbol('close');
const kClosed = Symbol('closed');
class Agent {
  constructor(name, delay) {
    this.name = name;
    this.delay = delay;
    this[kClosed] = false;
  }
  close() {
    return new Promise((resolve) => setTimeout(() => {
      this[kClosed] = true;
      resolve(`${this.name} closed`);
    }, this.delay));
  }
}
class EnvAgent {
  constructor() {
    this.noProxy = new Agent('direct', 3);
    this.http = new Agent('http', 1);
    this.https = new Agent('https', 2);
    this.https[kClosed] = true;
  }
  [kClose]() {
    return Promise.all([
      this.noProxy.close(),
      !this.http[kClosed] && this.http.close(),
      !this.https[kClosed] && this.https.close(),
    ]);
  }
}
const agent = new EnvAgent();
agent[kClose]().then((results) => {
  console.log(JSON.stringify(results), agent.http[kClosed], agent.noProxy[kClosed]);
});
