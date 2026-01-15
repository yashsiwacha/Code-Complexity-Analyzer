const { ComplexityAnalyzer } = require('./out/complexityAnalyzer');

const code = `function palindromePartition(s) {
    const n = s.length;
    const dp = Array(n).fill(0).map(() => Array(n).fill(0));
    for (let len = 2; len <= n; len++) {
        for (let i = 0; i < n - len + 1; i++) {
            let j = i + len - 1;
            if (s[i] === s[j] && dp[i + 1][j - 1] === 0) {
                dp[i][j] = 0;
            } else {
                dp[i][j] = Infinity;
                for (let k = i; k < j; k++) {
                    dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + 1);
                }
            }
        }
    }
    return dp[0][n - 1];
}`;

const analyzer = new ComplexityAnalyzer();
const result = analyzer.analyze(code, 'javascript');
console.log('\nPalindrome Partitioning Analysis:');
console.log('Expected: O(n³)');
console.log('Got:', result.timeComplexity);
console.log('\nFull result:', JSON.stringify(result, null, 2));
