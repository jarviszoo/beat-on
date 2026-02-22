import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { WorkoutSession } from './session.js';

const sessions = new Map();

function getOrCreateSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, new WorkoutSession());
  }
  return sessions.get(sessionId);
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/health') {
    sendJson(res, 200, { status: 'ok', service: 'onbeat-backend', sessions: sessions.size });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/sessions') {
    try {
      const payload = await readJson(req);
      const sessionId = randomUUID();
      const session = new WorkoutSession(payload);
      sessions.set(sessionId, session);
      sendJson(res, 201, { sessionId, config: session.config });
    } catch {
      sendJson(res, 400, { error: 'invalid_json' });
    }
    return;
  }

  if (req.method === 'PATCH' && url.pathname.startsWith('/sessions/')) {
    const sessionId = url.pathname.split('/')[2];
    const session = sessions.get(sessionId);
    if (!session) {
      sendJson(res, 404, { error: 'session_not_found' });
      return;
    }

    try {
      const payload = await readJson(req);
      const config = session.updateConfig(payload);
      sendJson(res, 200, { sessionId, config });
    } catch {
      sendJson(res, 400, { error: 'invalid_json' });
    }
    return;
  }

  if (req.method === 'POST' && url.pathname === '/telemetry') {
    const sessionId = url.searchParams.get('sessionId');
    if (!sessionId) {
      sendJson(res, 400, { error: 'session_id_required' });
      return;
    }

    const session = getOrCreateSession(sessionId);
    try {
      const payload = await readJson(req);
      const command = session.ingestTelemetry(payload);
      sendJson(res, 200, command);
    } catch (error) {
      sendJson(res, 400, { error: 'invalid_telemetry', message: error.message });
    }
    return;
  }

  sendJson(res, 404, { error: 'not_found' });
});

const PORT = Number(process.env.PORT ?? 8080);

if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Onbeat backend listening on :${PORT}`);
  });
}

export { server };
