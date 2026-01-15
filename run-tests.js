const { ComplexityAnalyzer } = require('./out/complexityAnalyzer');

const analyzer = new ComplexityAnalyzer();
let passed = 0;
let failed = 0;

function test(name, code, expectedTime, expectedPattern) {
    try {
        const result = analyzer.analyze(code);
        if (result.timeComplexity === expectedTime && 
            (!expectedPattern || result.algorithmPattern === expectedPattern)) {
            console.log(`✅ PASS: ${name}`);
            console.log(`   Got: ${result.timeComplexity}${result.algorithmPattern ? ' (' + result.algorithmPattern + ')' : ''}`);
            passed++;
        } else {
            console.log(`❌ FAIL: ${name}`);
            console.log(`   Expected: ${expectedTime}${expectedPattern ? ' (' + expectedPattern + ')' : ''}`);
            console.log(`   Got: ${result.timeComplexity}${result.algorithmPattern ? ' (' + result.algorithmPattern + ')' : ''}`);
            failed++;
        }
    } catch (e) {
        console.log(`❌ ERROR: ${name}`);
        console.log(`   ${e.message}`);
        failed++;
    }
}

console.log('═══════════════════════════════════════════════');
console.log('   CODE COMPLEXITY ANALYZER - UNIT TESTS');
console.log('═══════════════════════════════════════════════\n');

// Basic Tests
console.log('📊 Basic Complexity Tests:');
test('Constant time O(1)', 
    'function get(x) { return x + 1; }', 
    'O(1)');

test('Single loop O(n)', 
    'for (let i = 0; i < n; i++) { console.log(i); }', 
    'O(n)');

test('Nested loops O(n²)', 
    `for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            console.log(i, j);
        }
    }`, 
    'O(n²)');

test('Triple nested loops O(n³)', 
    `for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            for (let k = 0; k < n; k++) {
                console.log(i, j, k);
            }
        }
    }`, 
    'O(n³)');

// Recursion Tests
console.log('\n🔄 Recursion Tests:');
test('Binary recursion O(2^n)', 
    `function fibonacci(n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    }`, 
    'O(2^n)');

test('Tail recursion O(n)', 
    `function factorial(n, acc = 1) {
        if (n <= 1) return acc;
        return factorial(n - 1, n * acc);
    }`, 
    'O(n)');

// Algorithm Pattern Tests
console.log('\n🎯 Algorithm Pattern Detection:');
test('Bubble Sort', 
    `function bubbleSort(arr) {
        for (let i = 0; i < arr.length; i++) {
            for (let j = 0; j < arr.length - i - 1; j++) {
                if (arr[j] > arr[j + 1]) {
                    let temp = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                }
            }
        }
    }`, 
    'O(n²)', 'Bubble Sort');

test('Binary Search', 
    `function binarySearch(arr, target) {
        let left = 0;
        let right = arr.length - 1;
        while (left <= right) {
            let mid = Math.floor((left + right) / 2);
            if (arr[mid] === target) return mid;
            else if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }`, 
    'O(log n)');

test('Merge Sort', 
    `function mergeSort(arr) {
        if (arr.length <= 1) return arr;
        const mid = Math.floor(arr.length / 2);
        const left = mergeSort(arr.slice(0, mid));
        const right = mergeSort(arr.slice(mid));
        return merge(left, right);
    }`, 
    'O(n log n)', 'Merge Sort');

test('Dynamic Programming', 
    `function fibonacci(n, memo = {}) {
        if (n in memo) return memo[n];
        if (n <= 1) return n;
        memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo);
        return memo[n];
    }`, 
    'O(n)', 'Dynamic Programming');

// Comment Filtering Tests
console.log('\n💬 Comment Filtering Tests:');
test('Ignore single-line comments', 
    `for (let i = 0; i < n; i++) {
        // for (let j = 0; j < n; j++) {
        //     console.log(j);
        // }
        console.log(i);
    }`, 
    'O(n)');

test('Ignore multi-line comments', 
    `for (let i = 0; i < n; i++) {
        /* for (let j = 0; j < n; j++) {
            console.log(j);
        } */
        console.log(i);
    }`, 
    'O(n)');

// Results
console.log('\n═══════════════════════════════════════════════');
console.log(`   TEST RESULTS: ${passed} passed, ${failed} failed`);
console.log('═══════════════════════════════════════════════');

process.exit(failed > 0 ? 1 : 0);
