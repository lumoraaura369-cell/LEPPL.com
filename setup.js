'use strict';
var getRedis = require('../_lib/redis').getRedis;
var KEYS = require('../_lib/redis').KEYS;
var auth = require('../_lib/auth');
var http = require('../_lib/http');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return http.sendError(res, 405, 'Method not allowed');
  try {
    var body = auth.readJsonBody(req);
    var password = (body.password || '').toString();
    if (password.length < 4) return http.sendError(res, 400, 'Password must be at least 4 characters.');

    var redis = getRedis();
    var existing = await redis.get(KEYS.PASSWORD);
    if (existing) return http.sendError(res, 409, 'Admin password is already set up. Please log in instead.');

    var hash = await auth.hashPassword(password);
    await redis.set(KEYS.PASSWORD, hash);
    var token = await auth.createSession(redis);
    auth.setSessionCookie(res, token, req);
    return http.sendJson(res, 200, { ok: true });
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
