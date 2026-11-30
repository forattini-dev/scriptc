// node:http client requests against a native server: options and URL forms,
// request bodies read through req.on('data'/'end'), response streaming,
// request functions used as values, connection errors and timeouts.
import { createServer, request as httpRequest } from 'node:http'
import { request as httpsRequest } from 'node:https'

const server = createServer((req, res) => {
  if (req.url === '/slow') return
  let body = ''
  req.on('data', (chunk) => { body += chunk.toString() })
  req.on('end', () => {
    res.writeHead(req.method === 'POST' ? 201 : 200, { 'content-type': 'application/json', connection: 'close' })
    res.end(JSON.stringify({ method: req.method, url: req.url, test: req.headers['x-test'] ?? null, body }))
  })
})

function collect(res) {
  return new Promise((resolve, reject) => {
    const chunks = []
    res.on('data', (chunk) => chunks.push(chunk))
    res.on('end', () => resolve(Buffer.concat(chunks).toString()))
    res.on('error', reject)
  })
}

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address()

  const posted = await new Promise((resolve, reject) => {
    const req = httpRequest({
      hostname: '127.0.0.1',
      port,
      path: '/items?id=7',
      method: 'POST',
      headers: { 'x-test': 'yes', connection: 'close' },
    }, (res) => {
      console.log('status', res.statusCode, res.statusMessage, res.headers['content-type'])
      collect(res).then(resolve, reject)
    })
    req.on('error', reject)
    req.write('hello ')
    req.end(Buffer.from('world'))
  })
  console.log('posted', posted)

  const useHttps = port < 0
  const doRequest = useHttps ? httpsRequest : httpRequest
  const viaValue = await new Promise((resolve, reject) => {
    const req = doRequest({ hostname: '127.0.0.1', port: String(port), path: '/value', headers: { connection: 'close' } }, (res) => {
      res.setEncoding('utf8')
      let text = ''
      res.on('data', (chunk) => { text += typeof chunk + ':' + chunk })
      res.on('end', () => resolve(text))
    })
    req.on('error', reject)
    req.end()
  })
  console.log('value', viaValue)

  const viaUrl = await new Promise((resolve, reject) => {
    httpRequest(`http://127.0.0.1:${port}/url?q=1`, (res) => collect(res).then(resolve, reject)).end()
  })
  console.log('url', viaUrl)

  const refused = await new Promise((resolve) => {
    const req = httpRequest({ hostname: '127.0.0.1', port: 1, path: '/' }, () => resolve('unexpected response'))
    req.on('error', (error) => resolve(error.code))
    req.end()
  })
  console.log('refused', refused)

  const custom = new Error('upstream timeout')
  const timedOut = await new Promise((resolve) => {
    const req = httpRequest({ hostname: '127.0.0.1', port, path: '/slow', timeout: 100, headers: { connection: 'close' } }, () => resolve('unexpected response'))
    req.on('timeout', () => {
      console.log('timeout event')
      req.destroy(custom)
    })
    req.on('error', (error) => resolve(`${error === custom} ${error.message}`))
    req.end()
  })
  console.log('timed out', timedOut)

  server.close(() => console.log('closed'))
})
