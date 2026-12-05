// shortcut: ambient test-only fs shim for two specs; remove when @types/node is added.
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: string): string;
}
