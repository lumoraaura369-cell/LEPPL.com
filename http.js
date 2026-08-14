/* ==========================================================================
   LUMMORA — api/_lib/http.js
   Small consistent JSON response helpers for plain Vercel Node functions.
   ========================================================================== */
'use strict';

function sendJson(res, status, obj) {
  res.status(status).json(obj);
}
function sendError(res, status, message, code) {
  var body = { error: message };
  if (code) body.code = code;
  res.status(status).json(body);
}
/** Use in a catch block: turns a thrown Error into a clean client-facing response. */
function handleCaughtError(res, err) {
  if (err && err.code === 'NO_REDIS') return sendError(res, 503, err.message, 'NO_REDIS');
  if (err && err.code === 'NO_BLOB') return sendError(res, 503, err.message, 'NO_BLOB');
  console.error(err);
  return sendError(res, 500, 'Something went wrong. Please try again.');
}

module.exports = { sendJson: sendJson, sendError: sendError, handleCaughtError: handleCaughtError };
