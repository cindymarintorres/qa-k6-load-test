import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { Rate, Trend } from 'k6/metrics';

// ── Métricas personalizadas ──────────────────────────────────────────────────
const errorRate   = new Rate('error_rate');
const loginTrend  = new Trend('login_response_time', true);

// ── Carga de usuarios desde CSV ──────────────────────────────────────────────
const users = new SharedArray('users', function () {
  const raw = open('./users.csv');
  return raw
    .split('\n')
    .slice(1)                        // saltar cabecera [user,passwd]
    .filter(line => line.trim())
    .map(line => {
      const [user, passwd] = line.split(',');
      return { user: user.trim(), passwd: passwd.trim() };
    });
});

// ── Configuración del escenario ──────────────────────────────────────────────
export const options = {
  stages: [
    { duration: '30s', target: 10 }, 
    { duration: '1m',  target: 20 },
    { duration: '20s', target: 0  },
  ],
  thresholds: {
    // Tiempo de respuesta máximo: 1.5 segundos (p95)
    'http_req_duration': ['p(95)<1500'],
    // Tasa de error aceptable: menor al 3%
    'error_rate':        ['rate<0.03'],
  },
};

// ── Función principal (un "usuario virtual") ─────────────────────────────────
export default function () {
  // Cada VU toma un usuario del CSV en round-robin
  const { user, passwd } = users[__VU % users.length];

  const url     = 'https://fakestoreapi.com/auth/login';
  const payload = JSON.stringify({ username: user, password: passwd });
  const params  = { headers: { 'Content-Type': 'application/json' } };

  const res = http.post(url, payload, params);

  // ── Validaciones ─────────────────────────────────────────────────────────
  const passed = check(res, {
    'App Transaction Balance response was OK': (r) => r.status === 200 || r.status === 201,
    'Tiempo de respuesta < 1500ms':            (r) => r.timings.duration < 1500,
    'Body contiene token':                     (r) => r.body && r.body.includes('token'),
  });

  // Registrar en métricas personalizadas
  errorRate.add(!passed);
  loginTrend.add(res.timings.duration);

  sleep(0.9); // ~1 req/seg por VU → 20 VUs ≈ 22 TPS
}
