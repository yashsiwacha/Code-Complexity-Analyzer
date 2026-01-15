// Simple test of nested loop detection
const code = `
for (let len = 2; len <= n; len++) {
    for (let i = 0; i < n - len + 1; i++) {
        if (condition) {
            dp[i][j] = 0;
        } else {
            for (let k = i; k < j; k++) {
                dp[i][j] = Math.min(dp[i][j], dp[i][k]);
            }
        }
    }
}`;

function detectLoops(code) {
    const loopPattern = /\bfor\s*\(/g;
    let maxDepth = 0;
    const lines = code.split('\n');
    let currentDepth = 0;
    let totalBraceDepth = 0;
    const isLoopBrace = [];
    let pendingLoop = false;

    for (let lineNum = 0; lineNum < lines.length; lineNum++) {
        const line = lines[lineNum];
        
        // Check for loop
        loopPattern.lastIndex = 0;
        const hasLoop = loopPattern.test(line);
        
        if (hasLoop) {
            pendingLoop = true;
            console.log(`Line ${lineNum}: Found loop - "${line.trim()}"`);
        }

        // Count braces
        const openBraces = (line.match(/\{/g) || []).length;
        const closeBraces = (line.match(/\}/g) || []).length;
        
        // Opening braces
        for (let i = 0; i < openBraces; i++) {
            totalBraceDepth++;
            if (pendingLoop && i === 0) {
                currentDepth++;
                maxDepth = Math.max(maxDepth, currentDepth);
                isLoopBrace.push(true);
                console.log(`Line ${lineNum}: Entering LOOP scope, depth now ${currentDepth}`);
                pendingLoop = false;
            } else {
                isLoopBrace.push(false);
                console.log(`Line ${lineNum}: Entering non-loop scope (if/else)`);
            }
        }
        
        // Closing braces
        for (let i = 0; i < closeBraces; i++) {
            if (isLoopBrace.length > 0) {
                const wasLoopBrace = isLoopBrace.pop();
                if (wasLoopBrace) {
                    currentDepth--;
                    console.log(`Line ${lineNum}: Exiting LOOP scope, depth now ${currentDepth}`);
                } else {
                    console.log(`Line ${lineNum}: Exiting non-loop scope`);
                }
            }
            totalBraceDepth--;
        }
    }

    return maxDepth;
}

const depth = detectLoops(code);
console.log(`\n✅ Max loop depth detected: ${depth}`);
console.log(`Expected: 3`);
