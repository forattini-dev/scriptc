'use strict';
class ProxyAgent {
  constructor(url) {
    this.url = url;
  }
}
class WebSocket {
  constructor(url) {
    this.url = url;
  }
}
module.exports = { ProxyAgent, WebSocket, version: '1.0.0' };
