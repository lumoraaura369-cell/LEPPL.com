'use strict';
var getRedis = require('../_lib/redis').getRedis;
var KEYS = require('../_lib/redis').KEYS;
var auth = require('../_lib/auth');
var http = require('../_lib/http');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return http.sendError(res, 405, 'Method not allowed');
  try {
    var redis = getRedis();
    var hash = await redis.get(KEYS.PASSWORD);
    var isSetUp = !!hash;
    var isLoggedIn = isSetUp && (await auth.isAuthenticated(redis, req));
    return http.sendJson(res, 200, { isSetUp: isSetUp, isLoggedIn: isLoggedIn });
  } catch (err) {
    return http.handleCaughtError(res, err);
  }
};
