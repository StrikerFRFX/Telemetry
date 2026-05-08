import dgram from 'node:dgram';

export const createUdpServer = (
  host: string,
  port: number,
  onMessage: (message: Buffer) => void
): dgram.Socket => {
  const server = dgram.createSocket('udp4');

  server.on('message', (message) => onMessage(message));

  server.bind(port, host);

  return server;
};
