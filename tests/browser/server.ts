import { existsSync } from 'node:fs';
import { preview } from 'vite';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  export interface ProvidedContext { baseUrl: string }
}

/** Serves the built site, so the tests see exactly what would be published. */
export default async function setup(project: TestProject) {
  if (!existsSync('dist/index.html')) throw new Error('Run "npm run build" first');
  const server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'silent' });
  const address = server.httpServer.address();
  if (!address || typeof address === 'string') throw new Error('No server address');
  project.provide('baseUrl', `http://127.0.0.1:${address.port}/`);
  return () => server.close();
}
