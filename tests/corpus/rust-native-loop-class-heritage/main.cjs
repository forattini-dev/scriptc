'use strict'
// ssh2's http-agents.js: one class declaration per loop iteration whose base
// is the loop variable (http.Agent, then https.Agent), loaded as a module.
const http = require('http')
const https = require('https')
const agents = require('./agents.cjs')

const plain = new agents.SSHTTPAgent({ host: 'a.test' })
const secure = new agents.SSHTTPSAgent({ host: 'b.test' }, { srcIP: '10.0.0.1' })
console.log(plain.describe(), '|', secure.describe())
console.log(plain instanceof http.Agent, plain instanceof https.Agent, plain instanceof agents.SSHTTPAgent, plain instanceof agents.SSHTTPSAgent)
console.log(secure instanceof http.Agent, secure instanceof https.Agent, secure instanceof agents.SSHTTPAgent, secure instanceof agents.SSHTTPSAgent)
console.log(agents.SSHTTPAgent === agents.SSHTTPSAgent, agents.SSHTTPAgent.name, Object.keys(agents).join(','))
