// An async request listener: http.createServer's void listener slot accepts
// an async function, and the response is written after awaited work.
import { createServer as createHttpServer } from 'node:http'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const server = createHttpServer(async (req, res) => {
  const method = req.method?.toUpperCase() ?? 'GET'
  const requestUrl = new URL(req.url ?? '/', 'http://127.0.0.1')
  const query = Object.fromEntries(requestUrl.searchParams.entries())
  await delay(5)
  const payload = await Promise.resolve({ method, path: requestUrl.pathname, query })
  res.writeHead(200, { 'content-type': 'application/json' })
  res.end(JSON.stringify(payload))
})

server.listen(0, '127.0.0.1', async () => {
  const { port } = server.address()
  const response = await fetch(`http://127.0.0.1:${port}/items?id=7&tag=x`)
  console.log(response.status, response.headers.get('content-type'), await response.text())
  server.close(() => console.log('closed'))
})
