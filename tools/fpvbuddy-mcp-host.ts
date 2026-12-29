// Which requests the MCP service answers: its own host, and a page of that host only.
import type { IncomingMessage, ServerResponse } from 'node:http';

function normalizedHost(value: string | string[] | undefined): string | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const parsed = new URL(`http://${value}`);
    if (parsed.username || parsed.password) return undefined;
    return parsed.hostname.toLowerCase();
  } catch {
    return undefined;
  }
}

export function reject(response: ServerResponse, status: number, message: string): void {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify({ error: message }));
}

export function isAllowedMcpRequest(hostHeader: string | string[] | undefined, origin: string | string[] | undefined, allowedHost: string): boolean {
  const host = normalizedHost(hostHeader);
  if (!host || host !== allowedHost.toLowerCase()) return false;

  if (origin === undefined) return true;
  if (typeof origin !== 'string') return false;
  try {
    const parsed = new URL(origin);
    return (
      !parsed.username &&
      !parsed.password &&
      parsed.protocol === 'https:' &&
      parsed.hostname.toLowerCase() === allowedHost.toLowerCase() &&
      parsed.port === ''
    );
  } catch {
    return false;
  }
}

export function validRequest(request: IncomingMessage, allowedHost: string): boolean {
  return isAllowedMcpRequest(request.headers.host, request.headers.origin, allowedHost);
}
