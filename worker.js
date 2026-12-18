const { parentPort } = require('worker_threads');

parentPort.on('message', (data) => {
  const { code, args } = data;
  try {
    const fn = new Function(...args, code);
    const result = fn(...args);
    parentPort.postMessage({ success: true, result });
  } catch (e) {
    const errorType = e instanceof SyntaxError ? 'Syntax Error' : 'Runtime Error';
    parentPort.postMessage({ success: false, error: `${errorType}: ${e.message}` });
  }
});

module.exports = {}; // Export empty to mark as module
