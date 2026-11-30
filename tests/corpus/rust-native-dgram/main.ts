// node:dgram over loopback: bind/listening/address, message delivery with
// rinfo, the (msg, offset, length, port, address) send form, once and
// removeListener, socket option setters and close callbacks.
import { createSocket, type RemoteInfo, type Socket } from "node:dgram";

const log: string[] = [];
const server: Socket = createSocket("udp4");
const client = createSocket({ type: "udp4" });

function onStray(msg: Buffer): void {
  log.push("stray listener must not run: " + msg.toString());
}

server.on("error", (error: Error) => {
  console.log("server error", error.message);
  server.close();
});

server.once("listening", () => {
  const address = server.address();
  console.log("listening", address.address, address.family, typeof address.port, address.port > 0);
  server.setBroadcast(true);
  server.setTTL(32);
  server.setMulticastTTL(4);
  client.send("ping", address.port, "127.0.0.1", (error: Error | null) => {
    console.log("client send callback", error === null || error === undefined);
  });
});

server.on("message", onStray);
server.removeListener("message", onStray);

server.on("message", (msg: Buffer, rinfo: RemoteInfo) => {
  console.log("server got", msg.toString(), rinfo.family, rinfo.address, rinfo.size, typeof rinfo.port);
  const reply = Buffer.from("pong:" + msg.toString());
  server.send(reply, 0, reply.length, rinfo.port, rinfo.address);
});

client.on("message", (msg: Buffer, rinfo: RemoteInfo) => {
  console.log("client got", msg.toString(), rinfo.size);
  client.close(() => {
    console.log("client closed");
    server.close(() => {
      console.log("server closed");
      console.log(log.length === 0 ? "no stray messages" : log.join("\n"));
    });
  });
});

server.bind(0, "127.0.0.1");
