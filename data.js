'use strict';
var getRedis = require('./_lib/redis').getRedis;
var KEYS = require('./_lib/redis').KEYS;
var auth = require('./_lib/auth');
var http = require('./_lib/http');
var seed = require('./_lib/seed');

module.exports = async function handler(req, res) {
  try {
    var redis = getRedis();

    if (req.method === 'GET') {
      var raw = await redis.get(KEYS.DATA);
      if (raw != null) {
        var data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        res.setHeader('Cache-Control', 'no-store');
        return http.sendJson(res, 200, data);
      }
      // First request ever: seed Redis so every future read/write is consistent.
      await redis.set(KEYS.DATA, JSON.stringify(seed));
      res.setHeader('Cache-Control', 'no-store');
      return http.sendJson(res, 200, seed);
    }

    if (req.method === 'POST') {
      var loggedIn = await auth.isAuthenticated(redis, req);
      if (!loggedIn) return http.sendError(res, 401, 'Please log in again.');
      var body = auth.readJsonBody(req);
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return http.sendError(res, 400, 'Invalid site data.');
      }
      await redis.set(KEYS.DATA, JSON.stringify(body));
      return http.sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE') {
      var loggedIn2 = await auth.isAuthenticated(redis, req);
      if (!loggedIn2) return http.sendError(res, 401, 'Please log in again.');
      await redis.set(KEYS.DATA, JSON.stringify(seed));
      return http.sendJson(res, 200, seed);
    }

    return http.sendError(res, 405, 'Method not allowed');
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
