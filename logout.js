'use strict';
var getRedis = require('../_lib/redis').getRedis;
var auth = require('../_lib/auth');
var http = require('../_lib/http');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return http.sendError(res, 405, 'Method not allowed');
  try {
    var redis = getRedis();
    var token = auth.getSessionToken(req);
    await auth.destroySession(redis, token);
    auth.clearSessionCookie(res, req);
    return http.sendJson(res, 200, { ok: true });
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
