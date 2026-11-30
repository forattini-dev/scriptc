'use strict'
// ssh2's client: `prompt: (...args) => this.emit('keyboard-interactive', ...args)`.
const EventEmitter = require('events')
class Client extends EventEmitter {
  auth() {
    return { prompt: (...args) => this.emit('keyboard-interactive', ...args) }
  }
}
const client = new Client()
client.on('keyboard-interactive', (name, instructions, lang, prompts, finish) => {
  console.log(name, instructions, lang, prompts.length, typeof finish)
  finish(['secret'])
})
const { prompt } = client.auth()
console.log(prompt('login', 'enter password', '', [{ prompt: 'Password: ', echo: false }], (answers) => console.log('answers', answers.join())))
console.log(client.emit('keyboard-interactive', ...['a', 'b', 'c', [], () => console.log('done')]), client.emit('unknown', ...[]))
