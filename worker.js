onmessage = function(event) {
  const { code, args } = event.data;
  
  try {
    // COMBINED VERIFIER & EVALUATOR
    // The constructor parses (verifies) and the call executes (evaluates)
    const fn = new Function(...args, code);
    const result = fn(...args);
    
    postMessage({ success: true, result });
  } catch (e) {
    // This catch block now handles both SyntaxErrors and RuntimeErrors
    const errorType = e instanceof SyntaxError ? 'Syntax Error' : 'Runtime Error';
    postMessage({ success: false, error: `${errorType}: ${e.message}` });
  }
};
