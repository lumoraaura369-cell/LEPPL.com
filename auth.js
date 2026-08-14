/* ==========================================================================
   LUMMORA — api/_lib/auth.js
   Password hashing (scrypt, no extra deps), session cookies, rate limiting.
   ========================================================================== */
'use strict';

var crypto = require('crypto');
var KEYS = require('./redis').KEYS;

var COOKIE_NAME = 'lummora_session';
var SESSION_TTL = 60 * 60 * 24 * 30; // 30 days
var MAX_LOGIN_ATTEMPTS = 8;
var ATTEMPT_WINDOW_SECONDS = 60 * 10; // 10 minutes

/* ---------- password hashing ---------- */
function hashPassword(password) {
  return new Promise(function (resolve, reject) {
    var salt = crypto.randomBytes(16).toString('hex');
    crypto.scrypt(password, salt, 64, function (err, derivedKey) {
      if (err) return reject(err);
      resolve(salt + ':' + derivedKey.toString('hex'));
    });
  });
}
function verifyPassword(password, stored) {
  return new Promise(function (resolve, reject) {
    if (!stored || stored.indexOf(':') === -1) return resolve(false);
    var parts = stored.split(':');
    crypto.scrypt(password, parts[0], 64, function (err, derivedKey) {
      if (err) return reject(err);
      var a = Buffer.from(parts[1], 'hex');
      if (a.length !== derivedKey.length) return resolve(false);
      resolve(crypto.timingSafeEqual(a, derivedKey));
    });
  });
}

/* ---------- cookies ---------- */
function parseCookies(req) {
  var header = req.headers && req.headers.cookie;
  var out = {};
  if (!header) return out;
  header.split(';').forEach(function (pair) {
    var idx = pair.indexOf('=');
    if (idx === -1) return;
    var k = pair.slice(0, idx).trim();
    var v = pair.slice(idx + 1).trim();
    try { out[k] = decodeURIComponent(v); } catch (e) { out[k] = v; }
  });
  return out;
}
function isLocalRequest(req) {
  var host = (req.headers && req.headers.host) || '';
  return host.indexOf('localhost') !== -1 || host.indexOf('127.0.0.1') !== -1;
}
function buildCookie(name, value, maxAgeSeconds, req) {
  var parts = [name + '=' + encodeURIComponent(value), 'Path=/', 'HttpOnly', 'SameSite=Strict', 'Max-Age=' + maxAgeSeconds];
  if (!isLocalRequest(req)) parts.push('Secure');
  return parts.join('; ');
}
function setSessionCookie(res, token, req) { res.setHeader('Set-Cookie', buildCookie(COOKIE_NAME, token, SESSION_TTL, req)); }
function clearSessionCookie(res, req) { res.setHeader('Set-Cookie', buildCookie(COOKIE_NAME, '', 0, req)); }
function getSessionToken(req) { return parseCookies(req)[COOKIE_NAME] || null; }

/* ---------- sessions (stored in Redis) ---------- */
function createSession(redis) {
  var token = crypto.randomBytes(32).toString('hex');
  return redis.set(KEYS.session(token), '1', { ex: SESSION_TTL }).then(function () { return token; });
}
function destroySession(redis, token) {
  if (!token) return Promise.resolve();
  return redis.del(KEYS.session(token));
}
function isAuthenticated(redis, req) {
  var token = getSessionToken(req);
  if (!token) return Promise.resolve(false);
  return redis.get(KEYS.session(token)).then(function (v) { return v != null; });
}

/* ---------- login rate limiting ---------- */
function getClientIp(req) {
  var fwd = req.headers && req.headers['x-forwarded-for'];
  if (fwd) return String(fwd).split(',')[0].trim();
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}
function checkRateLimit(redis, ip) {
  return redis.get(KEYS.failcount(ip)).then(function (count) {
    return !(count && parseInt(count, 10) >= MAX_LOGIN_ATTEMPTS);
  });
}
function recordFailedAttempt(redis, ip) {
  var key = KEYS.failcount(ip);
  return redis.incr(key).then(function (count) {
    if (count === 1) return redis.expire(key, ATTEMPT_WINDOW_SECONDS);
    return count;
  });
}
function clearRateLimit(redis, ip) { return redis.del(KEYS.failcount(ip)); }

/* ---------- misc ---------- */
function readJsonBody(req) {
  if (req.body == null) return {};
  if (typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body); } catch (e) { return {}; }
}

module.exports = {
  hashPassword: hashPassword,
  verifyPassword: verifyPassword,
  setSessionCookie: setSessionCookie,
  clearSessionCookie: clearSessionCookie,
  getSessionToken: getSessionToken,
  createSession: createSession,
  destroySession: destroySession,
  isAuthenticated: isAuthenticated,
  getClientIp: getClientIp,
  checkRateLimit: checkRateLimit,
  recordFailedAttempt: recordFailedAttempt,
  clearRateLimit: clearRateLimit,
  readJsonBody: readJsonBody
};
