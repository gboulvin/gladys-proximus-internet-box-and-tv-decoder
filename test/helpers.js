// A local TCP server standing in for a Proximus appliance (loopback only).
import net from 'node:net';

export async function listen() {
  const server = net.createServer((socket) => socket.end());
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { port: server.address().port, close: () => new Promise((r) => server.close(r)) };
}

// A port nobody listens on: bind, read it, release it.
export async function closedPort() {
  const server = await listen();
  await server.close();
  return server.port;
}
