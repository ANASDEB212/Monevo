const crypto = require('crypto');
// Returns { token (send to user), hash (store in DB) }
const createToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
};
const hashToken = (token) => crypto.createHash('sha256').update(String(token)).digest('hex');
module.exports = { createToken, hashToken };
