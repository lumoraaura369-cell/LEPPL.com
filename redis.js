/* ==========================================================================
   LUMMORA — api/_lib/redis.js
   Shared Upstash Redis client + key names. All site data lives in Redis so
   every visitor (not just the browser that made the edit) sees the same data.
   ========================================================================== */
'use strict';

var Redis = require('@upstash/redis').Redis;

var client = null;

function hasEnv() {
  return !!(
    (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) ||
    (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)
  );
}

/** Throws a clear, actionable error if the Redis integration isn't connected yet. */
function getRedis() {
  if (!hasEnv()) {
    var err = new Error(
      'Database not configured: connect "Upstash for Redis" to this project from the Vercel Marketplace (Storage tab), then redeploy.'
    );
    err.code = 'NO_REDIS';
    throw err;
  }
  if (!client) client = Redis.fromEnv();
  return client;
}

var KEYS = {
  DATA: 'lummora:site:data',
  PASSWORD: 'lummora:auth:password',
  session: function (token) { return 'lummora:auth:session:' + token; },
  failcount: function (ip) { return 'lummora:auth:failcount:' + ip; }
};

module.exports = { getRedis: getRedis, hasEnv: hasEnv, KEYS: KEYS };
