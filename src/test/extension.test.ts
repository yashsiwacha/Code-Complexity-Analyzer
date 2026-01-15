import * as vscode from 'vscode';
import { ComplexityAnalyzer } from '../complexityAnalyzer';

suite('Code Complexity Analyzer Test Suite', () => {
    
    const analyzer = new ComplexityAnalyzer();

    suite('Basic Complexity Tests', () => {
        test('Should detect O(1) for constant time', () => {
            const code = `
                function getValue(x) {
                    return x + 1;
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(1)') {
                throw new Error(`Expected O(1), got ${result.timeComplexity}`);
            }
        });

        test('Should detect O(n) for single loop', () => {
            const code = `
                function sum(arr) {
                    let total = 0;
                    for (let i = 0; i < arr.length; i++) {
                        total += arr[i];
                    }
                    return total;
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(n)') {
                throw new Error(`Expected O(n), got ${result.timeComplexity}`);
            }
        });

        test('Should detect O(n²) for nested loops', () => {
            const code = `
                function bubbleSort(arr) {
                    for (let i = 0; i < arr.length; i++) {
                        for (let j = 0; j < arr.length; j++) {
                            if (arr[j] > arr[j+1]) {
                                let temp = arr[j];
                                arr[j] = arr[j+1];
                                arr[j+1] = temp;
                            }
                        }
                    }
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(n²)') {
                throw new Error(`Expected O(n²), got ${result.timeComplexity}`);
            }
        });

        test('Should detect O(n³) for triple nested loops', () => {
            const code = `
                function tripleLoop(n) {
                    for (let i = 0; i < n; i++) {
                        for (let j = 0; j < n; j++) {
                            for (let k = 0; k < n; k++) {
                                console.log(i, j, k);
                            }
                        }
                    }
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(n³)') {
                throw new Error(`Expected O(n³), got ${result.timeComplexity}`);
            }
        });
    });

    suite('Recursion Detection Tests', () => {
        test('Should detect O(2^n) for naive Fibonacci', () => {
            const code = `
                function fibonacci(n) {
                    if (n <= 1) return n;
                    return fibonacci(n - 1) + fibonacci(n - 2);
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(2^n)') {
                throw new Error(`Expected O(2^n), got ${result.timeComplexity}`);
            }
        });

        test('Should detect O(n) for tail recursion', () => {
            const code = `
                function factorial(n, acc = 1) {
                    if (n <= 1) return acc;
                    return factorial(n - 1, n * acc);
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(n)') {
                throw new Error(`Expected O(n), got ${result.timeComplexity}`);
            }
        });
    });

    suite('Algorithm Pattern Detection Tests', () => {
        test('Should detect Bubble Sort pattern', () => {
            const code = `
                function bubbleSort(arr) {
                    for (let i = 0; i < arr.length; i++) {
                        for (let j = 0; j < arr.length - i - 1; j++) {
                            if (arr[j] > arr[j + 1]) {
                                let temp = arr[j];
                                arr[j] = arr[j + 1];
                                arr[j + 1] = temp;
                            }
                        }
                    }
                }
            `;
            const result = analyzer.analyze(code);
            if (result.algorithmPattern !== 'Bubble Sort') {
                throw new Error(`Expected Bubble Sort pattern, got ${result.algorithmPattern}`);
            }
        });

        test('Should detect Binary Search pattern', () => {
            const code = `
                function binarySearch(arr, target) {
                    let left = 0;
                    let right = arr.length - 1;
                    while (left <= right) {
                        let mid = Math.floor((left + right) / 2);
                        if (arr[mid] === target) return mid;
                        else if (arr[mid] < target) left = mid + 1;
                        else right = mid - 1;
                    }
                    return -1;
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(log n)') {
                throw new Error(`Expected O(log n), got ${result.timeComplexity}`);
            }
        });

        test('Should detect Dynamic Programming', () => {
            const code = `
                function fibonacci(n, memo = {}) {
                    if (n in memo) return memo[n];
                    if (n <= 1) return n;
                    memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo);
                    return memo[n];
                }
            `;
            const result = analyzer.analyze(code);
            if (result.algorithmPattern !== 'Dynamic Programming') {
                throw new Error(`Expected Dynamic Programming, got ${result.algorithmPattern}`);
            }
        });

        test('Should detect Merge Sort pattern', () => {
            const code = `
                function mergeSort(arr) {
                    if (arr.length <= 1) return arr;
                    const mid = Math.floor(arr.length / 2);
                    const left = mergeSort(arr.slice(0, mid));
                    const right = mergeSort(arr.slice(mid));
                    return merge(left, right);
                }
            `;
            const result = analyzer.analyze(code);
            if (result.algorithmPattern !== 'Merge Sort') {
                throw new Error(`Expected Merge Sort, got ${result.algorithmPattern}`);
            }
        });
    });

    suite('Comment Filtering Tests', () => {
        test('Should ignore single-line commented loops', () => {
            const code = `
                function test(n) {
                    for (let i = 0; i < n; i++) {
                        // for (let j = 0; j < n; j++) {
                        //     console.log(j);
                        // }
                        console.log(i);
                    }
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(n)') {
                throw new Error(`Expected O(n) (should ignore comments), got ${result.timeComplexity}`);
            }
        });

        test('Should ignore multi-line commented loops', () => {
            const code = `
                function test(n) {
                    for (let i = 0; i < n; i++) {
                        /* for (let j = 0; j < n; j++) {
                            console.log(j);
                        } */
                        console.log(i);
                    }
                }
            `;
            const result = analyzer.analyze(code);
            if (result.timeComplexity !== 'O(n)') {
                throw new Error(`Expected O(n) (should ignore comments), got ${result.timeComplexity}`);
            }
        });
    });

    suite('Space Complexity Tests', () => {
        test('Should detect O(n) space for array allocation', () => {
            const code = `
                function createArray(n) {
                    const arr = new Array(n);
                    return arr;
                }
            `;
            const result = analyzer.analyze(code);
            if (result.spaceComplexity !== 'O(n)') {
                throw new Error(`Expected O(n) space, got ${result.spaceComplexity}`);
            }
        });

        test('Should detect O(n²) space for matrix', () => {
            const code = `
                function createMatrix(n) {
                    const matrix = [];
                    for (let i = 0; i < n; i++) {
                        matrix[i] = [];
                    }
                    return matrix;
                }
            `;
            const result = analyzer.analyze(code);
            if (result.spaceComplexity !== 'O(n²)') {
                throw new Error(`Expected O(n²) space, got ${result.spaceComplexity}`);
            }
        });
    });

    suite('Confidence Level Tests', () => {
        test('Should return high confidence for bubble sort', () => {
            const code = `
                function bubbleSort(arr) {
                    for (let i = 0; i < arr.length; i++) {
                        for (let j = 0; j < arr.length - 1; j++) {
                            if (arr[j] > arr[j + 1]) {
                                let temp = arr[j];
                                arr[j] = arr[j + 1];
                                arr[j + 1] = temp;
                            }
                        }
                    }
                }
            `;
            const result = analyzer.analyze(code);
            if (result.confidence !== 'high') {
                throw new Error(`Expected high confidence, got ${result.confidence}`);
            }
        });
    });

    suite('Extension Command Tests', () => {
        test('Extension commands should be registered', async () => {
            const commands = await vscode.commands.getCommands(true);
            const hasComplexityCommand = commands.indexOf('extension.analyzeComplexity') !== -1;
            
            if (!hasComplexityCommand) {
                throw new Error('Complexity analyzer command not registered');
            }
        });
    });
});
