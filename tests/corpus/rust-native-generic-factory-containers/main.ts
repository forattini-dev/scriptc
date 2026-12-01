// raffel's createRegistrationService<TChannel, TTcpHandler, ...>: a generic
// factory whose closures register into containers the caller owns. The
// caller must observe every push and set through its own arrays and maps.
interface ChannelLike {
  name: string
}
interface HandlerLike {
  name: string
  config: { port: number }
}
interface Channel extends ChannelLike {
  topic: string
}
interface TcpHandler extends HandlerLike {
  protocol: 'tcp'
}

function createRegistrationService<TChannel extends ChannelLike, THandler extends HandlerLike>(ctx: {
  log: (message: string) => void
}) {
  function registerChannel(registry: Map<string, TChannel>, channel: TChannel): void {
    registry.set(channel.name, channel)
    ctx.log(`channel ${channel.name}`)
  }
  function registerHandler(handlers: THandler[], handler: THandler): void {
    handlers.push(handler)
    ctx.log(`handler ${handler.name}:${handler.config.port}`)
  }
  function applyDiscovery(
    discovered: { channels: TChannel[]; handlers: THandler[] },
    registry: Map<string, TChannel>,
    handlers: THandler[],
  ): { names: Set<string> } {
    const names = new Set<string>()
    for (const channel of discovered.channels) {
      registerChannel(registry, channel)
      names.add(channel.name)
    }
    for (const handler of discovered.handlers) {
      registerHandler(handlers, handler)
      names.add(handler.name)
    }
    return { names }
  }
  return { registerChannel, registerHandler, applyDiscovery }
}

const lines: string[] = []
const service = createRegistrationService<Channel, TcpHandler>({ log: (message) => lines.push(message) })
const channels = new Map<string, Channel>()
const handlers: TcpHandler[] = []
service.registerChannel(channels, { name: 'news', topic: 'daily' })
service.registerHandler(handlers, { name: 'echo', protocol: 'tcp', config: { port: 7000 } })
const { names } = service.applyDiscovery(
  {
    channels: [{ name: 'alerts', topic: 'ops' }],
    handlers: [{ name: 'chat', protocol: 'tcp', config: { port: 7001 } }],
  },
  channels,
  handlers,
)
console.log(lines.join(' | '))
console.log([...channels.keys()].join(','), channels.get('alerts')?.topic)
console.log(handlers.map((handler) => `${handler.name}/${handler.protocol}/${handler.config.port}`).join(','))
console.log([...names].join(','))
