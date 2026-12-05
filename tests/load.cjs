// Loads the browser case files into Node for tests.
const path = require('path');
module.exports = function load() {
  global.window = {};
  for (const f of ['cases.js', 'cases-er.js', 'cases-peds.js', 'cases-women.js', 'cases-results.js']) {
    delete require.cache[require.resolve(path.join(__dirname, '..', f))];
    require(path.join(__dirname, '..', f));
  }
  const SIM = require(path.join(__dirname, '..', 'sim.js'));
  return { CASES: window.NS_CASES, SIM };
};
