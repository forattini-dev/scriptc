'use strict'
// Loaded through require(): ssh2's http-agents.js shape.
// ssh2's http-agents.js: one class declaration per loop iteration whose base
// is the loop variable (http.Agent, then https.Agent).
const { Agent: HttpAgent } = require('http')
const { Agent: HttpsAgent } = require('https')

const agents = exports
for (const ctor of [HttpAgent, HttpsAgent]) {
  class SSHAgent extends ctor {
    constructor(connectCfg, agentOptions) {
      super(agentOptions)
      this._connectCfg = connectCfg
      this._defaultSrcIP = (agentOptions && agentOptions.srcIP) || 'localhost'
    }
    describe() {
      return `${ctor === HttpAgent ? 'http' : 'https'} ${this._connectCfg.host} ${this._defaultSrcIP}`
    }
  }
  agents[ctor === HttpAgent ? 'SSHTTPAgent' : 'SSHTTPSAgent'] = SSHAgent
}

