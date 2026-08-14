'use strict';
var getRedis = require('../_lib/redis').getRedis;
var KEYS = require('../_lib/redis').KEYS;
var auth = require('../_lib/auth');
var http = require('../_lib/http');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return http.sendError(res, 405, 'Method not allowed');
  try {
    var redis = getRedis();
    var ip = auth.getClientIp(req);

    var allowed = await auth.checkRateLimit(redis, ip);
    if (!allowed) return http.sendError(res, 429, 'Too many attempts. Please try again in a few minutes.');

    var body = auth.readJsonBody(req);
    var password = (body.password || '').toString();

    var hash = await redis.get(KEYS.PASSWORD);
    if (!hash) return http.sendError(res, 400, 'No admin password has been set up yet.');

    var ok = await auth.verifyPassword(password, hash);
    if (!ok) {
      await auth.recordFailedAttempt(redis, ip);
      return http.sendError(res, 401, 'Incorrect password.');
    }

    await auth.clearRateLimit(redis, ip);
    var token = await auth.createSession(redis);
    auth.setSessionCookie(res, token, req);
    return http.sendJson(res, 200, { ok: true });
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
