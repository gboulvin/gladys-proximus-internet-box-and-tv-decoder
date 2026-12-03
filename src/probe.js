// -----------------------------------------------------------------------------
// Local reachability probe: open a TCP connection to host:port and measure how
// long it takes. Neither the Internet Box nor the TV decoder offers a public
// API, so "something answers on its port" is the only honest local signal.
// -----------------------------------------------------------------------------

import net from 'node:net';

/**
 * @param {string} host IP address or host name on the home network
 * @param {number} port TCP port to try
 * @param {number} timeoutMs give up after this delay
 * @returns {Promise<{ online: boolean, latencyMs: number | null }>} never rejects
 */
export function probe(host, port, timeoutMs) {
  return new Promise((resolve) => {
    const started = Date.now();
    const socket = net.connect({ host, port });
    let settled = false;
    const finish = (online) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ online, latencyMs: online ? Math.max(1, Date.now() - started) : null });
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => finish(true));
    socket.once('timeout', () => finish(false));
    socket.once('error', () => finish(false));
  });
}
