// Loads the app's content scripts into a Node context for testing
const fs = require('fs');
const path = require('path');
const vm = require('vm');
module.exports = function load(files) {
  files = files || require('../order').content;
  const ctx = { console, Math, Date, JSON, Set, Map, Array, Object, String, Number, Error, parseFloat, parseInt, isNaN };
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8'), ctx, { filename: f });
  return ctx.TT;
};
