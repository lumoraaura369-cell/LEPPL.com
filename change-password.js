'use strict';
var getRedis = require('../_lib/redis').getRedis;
var KEYS = require('../_lib/redis').KEYS;
var auth = require('../_lib/auth');
var http = require('../_lib/http');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return http.sendError(res, 405, 'Method not allowed');
  try {
    var redis = getRedis();
    var loggedIn = await auth.isAuthenticated(redis, req);
    if (!loggedIn) return http.sendError(res, 401, 'Please log in again.');

    var body = auth.readJsonBody(req);
    var current = (body.currentPassword || '').toString();
    var next = (body.newPassword || '').toString();
    if (next.length < 4) return http.sendError(res, 400, 'New password must be at least 4 characters.');

    var hash = await redis.get(KEYS.PASSWORD);
    var ok = await auth.verifyPassword(current, hash);
    if (!ok) return http.sendError(res, 401, 'Current password is incorrect.');

    var newHash = await auth.hashPassword(next);
    await redis.set(KEYS.PASSWORD, newHash);
    return http.sendJson(res, 200, { ok: true });
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
