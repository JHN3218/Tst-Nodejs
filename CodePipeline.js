const { Worker } = require('worker_threads');
const path = require('path');

const SecurityPolicy = {
  forbiddenKeywords: ['process', 'require', 'module', 'global', 'child_process', 'fs'],
};

const CodePipeline = {
  validate(code) {
    const foundForbidden = SecurityPolicy.forbiddenKeywords.filter(word => 
      code.includes(word)
    );

    if (foundForbidden.length > 0) {
      return { 
        success: false, 
        error: `Security Violation: Forbidden terms found (${foundForbidden.join(', ')})` 
      };
    }
    return { success: true };
  },

  async runIsolated(code, args = []) {
    return new Promise((resolve) => {
      // Resolve path to the worker file relative to this library
      const workerPath = path.join(__dirname, 'worker.js');
      const worker = new Worker(workerPath);
      
      worker.postMessage({ code, args });

      worker.on('message', (data) => {
        resolve(data);
        worker.terminate();
      });

      worker.on('error', (err) => {
        resolve({ success: false, error: `Worker Crash: ${err.message}` });
        worker.terminate();
      });
    });
  },

  async process(code, args = []) {
    const validation = this.validate(code);
    if (!validation.success) return validation;
    return await this.runIsolated(code, args);
  }
};

module.exports = CodePipeline;
