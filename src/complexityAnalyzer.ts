import * as vscode from 'vscode';

export interface ComplexityResult {
    timeComplexity: string;
    spaceComplexity: string;
    details: string[];
    confidence: 'high' | 'medium' | 'low';
    algorithmPattern?: string;
}

export class ComplexityAnalyzer {
    
    /**
     * Analyzes code and returns complexity estimation
     */
    public analyze(code: string, languageId?: string): ComplexityResult {
        const details: string[] = [];
        let timeComplexity = 'O(1)';
        let spaceComplexity = 'O(1)';
        let confidence: 'high' | 'medium' | 'low' = 'high';
        let algorithmPattern: string | undefined;

        // Remove comments before analysis
        const cleanCode = this.removeComments(code, languageId);

        // Detect common algorithm patterns first
        const algorithmDetection = this.detectAlgorithmPattern(cleanCode, languageId);
        if (algorithmDetection) {
            timeComplexity = algorithmDetection.timeComplexity;
            spaceComplexity = algorithmDetection.spaceComplexity;
            details.push(`🎯 Detected: ${algorithmDetection.name}`);
            details.push(`   ${algorithmDetection.description}`);
            algorithmPattern = algorithmDetection.name;
            confidence = algorithmDetection.confidence;
        } else {
            // Fallback to pattern-based analysis
            this.performPatternAnalysis(cleanCode, languageId, details, timeComplexity, spaceComplexity);
        }

        // Detect nested loops (even if there's no algorithm pattern)
        const nestedLoopDepth = this.detectNestedLoops(cleanCode, languageId);
        
        // Check for array sort which is O(n log n)
        const hasArraySort = /\.sort\s*\(/.test(cleanCode);
        if (hasArraySort && nestedLoopDepth === 1) {
            timeComplexity = 'O(n log n)';
            details.push('📊 Array sort detected → O(n log n)');
        } else if (nestedLoopDepth > 0) {
            // If no algorithm pattern detected, use nested loop complexity
            if (!algorithmPattern) {
                if (nestedLoopDepth === 1) {
                    timeComplexity = 'O(n)';
                    details.push('📊 Found 1 loop → O(n)');
                } else if (nestedLoopDepth === 2) {
                    timeComplexity = 'O(n²)';
                    details.push('📊 Found 2 nested loops → O(n²)');
                } else if (nestedLoopDepth === 3) {
                    timeComplexity = 'O(n³)';
                    details.push('📊 Found 3 nested loops → O(n³)');
                } else {
                    timeComplexity = `O(n^${nestedLoopDepth})`;
                    details.push(`📊 Found ${nestedLoopDepth} nested loops → O(n^${nestedLoopDepth})`);
                }
            }
        }

        // Detect recursion
        const recursionAnalysis = this.analyzeRecursion(cleanCode, languageId);
        if (recursionAnalysis.hasRecursion && !algorithmPattern) {
            timeComplexity = recursionAnalysis.complexity;
            details.push(`🔄 ${recursionAnalysis.description}`);
            if (recursionAnalysis.hasMemoization) {
                details.push('   ✨ Memoization detected - optimized complexity');
            }
            confidence = recursionAnalysis.confidence;
        }

        // Detect binary search pattern
        if (this.isBinarySearch(cleanCode, languageId) && !algorithmPattern) {
            timeComplexity = 'O(log n)';
            details.push('🔍 Binary search pattern detected → O(log n)');
        }

        // Detect space complexity
        const spaceAnalysis = this.analyzeSpaceComplexity(cleanCode, languageId);
        spaceComplexity = spaceAnalysis.complexity;
        details.push(...spaceAnalysis.details);

        if (details.length === 0) {
            details.push('✅ No loops or recursion detected → O(1) time and space');
        }

        return {
            timeComplexity,
            spaceComplexity,
            details,
            confidence,
            algorithmPattern
        };
    }

    /**
     * Removes comments from code to avoid false positives
     */
    private removeComments(code: string, languageId?: string): string {
        let cleaned = code;

        // Remove single-line comments (// ...)
        cleaned = cleaned.replace(/\/\/.*$/gm, '');

        // Remove multi-line comments (/* ... */)
        cleaned = cleaned.replace(/\/\*[\s\S]*?\*\//g, '');

        // Python comments (#)
        if (languageId === 'python') {
            cleaned = cleaned.replace(/#.*$/gm, '');
        }

        return cleaned;
    }

    /**
     * Detects common algorithm patterns
     */
    private detectAlgorithmPattern(code: string, languageId?: string): {
        name: string;
        timeComplexity: string;
        spaceComplexity: string;
        description: string;
        confidence: 'high' | 'medium' | 'low';
    } | null {
        // Bubble Sort
        if (this.isBubbleSort(code)) {
            return {
                name: 'Bubble Sort',
                timeComplexity: 'O(n²)',
                spaceComplexity: 'O(1)',
                description: 'Classic bubble sort with adjacent element swaps',
                confidence: 'high'
            };
        }

        // Quick Sort
        if (this.isQuickSort(code)) {
            return {
                name: 'Quick Sort',
                timeComplexity: 'O(n log n)',
                spaceComplexity: 'O(log n)',
                description: 'Divide-and-conquer sorting with pivot partitioning',
                confidence: 'high'
            };
        }

        // Merge Sort
        if (this.isMergeSort(code)) {
            return {
                name: 'Merge Sort',
                timeComplexity: 'O(n log n)',
                spaceComplexity: 'O(n)',
                description: 'Divide-and-conquer with merge operations',
                confidence: 'high'
            };
        }

        // Heap Sort
        if (this.isHeapSort(code)) {
            return {
                name: 'Heap Sort',
                timeComplexity: 'O(n log n)',
                spaceComplexity: 'O(1)',
                description: 'Heap-based sorting algorithm',
                confidence: 'high'
            };
        }

        // Shell Sort
        if (this.isShellSort(code)) {
            return {
                name: 'Shell Sort',
                timeComplexity: 'O(n log n)',
                spaceComplexity: 'O(1)',
                description: 'Gap-based sorting algorithm',
                confidence: 'high'
            };
        }

        // Binary Search (check before BST)
        if (this.isBinarySearch(code, languageId)) {
            return {
                name: 'Binary Search',
                timeComplexity: 'O(log n)',
                spaceComplexity: 'O(1)',
                description: 'Binary search algorithm',
                confidence: 'high'
            };
        }

        // Interpolation Search
        if (this.isInterpolationSearch(code)) {
            return {
                name: 'Interpolation Search',
                timeComplexity: 'O(log n)',
                spaceComplexity: 'O(1)',
                description: 'Improved search with position estimation',
                confidence: 'medium'
            };
        }

        // Exponential Search
        if (this.isExponentialSearch(code)) {
            return {
                name: 'Exponential Search',
                timeComplexity: 'O(log n)',
                spaceComplexity: 'O(1)',
                description: 'Exponential jump then binary search',
                confidence: 'medium'
            };
        }

        // Binary Search Tree operations
        if (this.isBSTOperation(code)) {
            return {
                name: 'Binary Search Tree Operation',
                timeComplexity: 'O(log n) average, O(n) worst',
                spaceComplexity: 'O(log n)',
                description: 'BST insertion/search/deletion',
                confidence: 'medium'
            };
        }

        // Dynamic Programming (Fibonacci with memoization)
        if (this.isDynamicProgramming(code)) {
            return {
                name: 'Dynamic Programming',
                timeComplexity: 'O(n)',
                spaceComplexity: 'O(n)',
                description: 'Memoization/tabulation pattern detected',
                confidence: 'high'
            };
        }

        // DP Coin Change (check before greedy)
        if (this.isDPCoinChange(code)) {
            return {
                name: 'DP Coin Change',
                timeComplexity: 'O(n)',
                spaceComplexity: 'O(n)',
                description: 'Dynamic programming coin change',
                confidence: 'high'
            };
        }

        // Greedy Coin Change (specific pattern: for with while)
        if (this.isGreedyCoinChange(code)) {
            return {
                name: 'Greedy Coin Change',
                timeComplexity: 'O(n)',
                spaceComplexity: 'O(1)',
                description: 'Greedy coin selection algorithm',
                confidence: 'high'
            };
        }

        // Huffman Coding
        if (this.isHuffmanCoding(code)) {
            return {
                name: 'Huffman Coding',
                timeComplexity: 'O(n log n)',
                spaceComplexity: 'O(n)',
                description: 'Huffman tree construction with priority queue',
                confidence: 'medium'
            };
        }

        // Dijkstra's Algorithm (check before graph traversal)
        if (this.isDijkstra(code)) {
            return {
                name: 'Dijkstra\'s Shortest Path',
                timeComplexity: 'O(n²)',
                spaceComplexity: 'O(n)',
                description: 'Shortest path with adjacency matrix',
                confidence: 'high'
            };
        }

        // Bellman-Ford Algorithm (check before graph traversal)
        if (this.isBellmanFord(code)) {
            return {
                name: 'Bellman-Ford Algorithm',
                timeComplexity: 'O(V + E)',
                spaceComplexity: 'O(V)',
                description: 'Shortest path with edge relaxation',
                confidence: 'high'
            };
        }

        // Graph traversal (BFS/DFS)
        if (this.isGraphTraversal(code)) {
            return {
                name: 'Graph Traversal (BFS/DFS)',
                timeComplexity: 'O(V + E)',
                spaceComplexity: 'O(V)',
                description: 'V = vertices, E = edges',
                confidence: 'medium'
            };
        }

        return null;
    }

    /**
     * Pattern analysis fallback
     */
    private performPatternAnalysis(
        code: string, 
        languageId: string | undefined, 
        details: string[], 
        timeComplexity: string, 
        spaceComplexity: string
    ): void {
        // This will be filled by existing logic
    }

    /**
     * Analyzes recursion patterns
     */
    private analyzeRecursion(code: string, languageId?: string): {
        hasRecursion: boolean;
        complexity: string;
        description: string;
        hasMemoization: boolean;
        confidence: 'high' | 'medium' | 'low';
    } {
        const hasRecursion = this.detectRecursion(code);
        
        if (!hasRecursion) {
            return {
                hasRecursion: false,
                complexity: 'O(1)',
                description: '',
                hasMemoization: false,
                confidence: 'high'
            };
        }

        const hasMemoization = this.detectMemoization(code);
        
        if (hasMemoization) {
            return {
                hasRecursion: true,
                complexity: 'O(n)',
                description: 'Recursion with memoization → O(n)',
                hasMemoization: true,
                confidence: 'high'
            };
        }

        if (this.isTailRecursion(code)) {
            return {
                hasRecursion: true,
                complexity: 'O(n)',
                description: 'Tail recursion (optimizable) → O(n)',
                hasMemoization: false,
                confidence: 'high'
            };
        }

        if (this.isDivideAndConquer(code)) {
            return {
                hasRecursion: true,
                complexity: 'O(n log n)',
                description: 'Recursive divide-and-conquer → O(n log n)',
                hasMemoization: false,
                confidence: 'high'
            };
        }

        // Single recursion with tree structure = O(n)
        if (this.isTreeTraversal(code)) {
            return {
                hasRecursion: true,
                complexity: 'O(n)',
                description: 'Tree traversal → O(n)',
                hasMemoization: false,
                confidence: 'high'
            };
        }
        
        if (this.isBinaryRecursion(code)) {
            return {
                hasRecursion: true,
                complexity: 'O(2^n)',
                description: 'Binary recursion (like naive Fibonacci) → O(2^n)',
                hasMemoization: false,
                confidence: 'high'
            };
        }

        return {
            hasRecursion: true,
            complexity: 'O(n) or higher',
            description: 'Recursion detected → Complexity depends on recursion tree structure',
            hasMemoization: false,
            confidence: 'low'
        };
    }

    /**
     * Analyzes space complexity
     */
    private analyzeSpaceComplexity(code: string, languageId?: string): {
        complexity: string;
        details: string[];
    } {
        const details: string[] = [];
        let complexity = 'O(1)';

        const arrayAllocations = this.countArrayAllocations(code, languageId);
        if (arrayAllocations > 0) {
            complexity = 'O(n)';
            details.push(`💾 ${arrayAllocations} array/collection allocation(s) → O(n) space`);
        }

        const hasRecursion = this.detectRecursion(code);
        if (hasRecursion) {
            if (this.isDivideAndConquer(code)) {
                details.push('💾 Recursion call stack → O(log n) space');
                complexity = complexity === 'O(n)' ? 'O(n)' : 'O(log n)';
            } else {
                details.push('💾 Recursion call stack → O(n) space');
                complexity = 'O(n)';
            }
        }

        const hasMatrix = /\[\s*\[\s*\]|\[\s*\w+\s*\[\s*\]/.test(code);
        if (hasMatrix) {
            complexity = 'O(n²)';
            details.push('💾 2D array/matrix detected → O(n²) space');
        }

        return { complexity, details };
    }

    /**
     * Counts maximum nested loop depth with language support
     */
    private detectNestedLoops(code: string, languageId?: string): number {
        const loopPatterns = this.getLoopPatterns(languageId);
        let maxDepth = 0;
        const lines = code.split('\n');
        let currentDepth = 0;
        let totalBraceDepth = 0;
        const isLoopBrace: boolean[] = []; // Track which braces belong to loops
        let pendingLoop = false; // Track if we saw a loop but haven't entered its scope yet

        for (const line of lines) {
            // Check for loop keywords - only count one per line
            let hasLoop = false;
            for (const pattern of loopPatterns) {
                // Reset regex state
                pattern.lastIndex = 0;
                if (pattern.test(line)) {
                    hasLoop = true;
                    break; // Only count first loop on a line
                }
            }

            // If we found a loop, mark it as pending
            if (hasLoop) {
                pendingLoop = true;
            }

            // Track brace depth
            const openBraces = (line.match(/\{/g) || []).length;
            const closeBraces = (line.match(/\}/g) || []).length;
            
            // Opening braces - track which ones are loops
            for (let i = 0; i < openBraces; i++) {
                totalBraceDepth++;
                // If we had a pending loop, this brace belongs to it
                if (pendingLoop && i === 0) {
                    currentDepth++;
                    maxDepth = Math.max(maxDepth, currentDepth);
                    isLoopBrace.push(true); // Mark this brace as belonging to a loop
                    pendingLoop = false; // Clear the pending flag
                } else {
                    isLoopBrace.push(false); // Not a loop brace
                }
            }
            
            // Closing braces - only decrement depth for loop braces
            for (let i = 0; i < closeBraces; i++) {
                if (isLoopBrace.length > 0) {
                    const wasLoopBrace = isLoopBrace.pop();
                    if (wasLoopBrace) {
                        currentDepth--;
                    }
                }
                totalBraceDepth--;
            }
        }

        return maxDepth;
    }

    /**
     * Get loop patterns based on language
     */
    private getLoopPatterns(languageId?: string): RegExp[] {
        const commonPatterns = [
            /\bfor\s*\(/gi,
            /\bwhile\s*\(/gi,
            /\bdo\s*\{/gi,
        ];

        const jsPatterns = [
            /\.forEach\s*\(/g,
            /\.map\s*\(/g,
            /\.filter\s*\(/g,
            /\.reduce\s*\(/g,
        ];

        const pythonPatterns = [
            /\bfor\s+\w+\s+in\s+/g,
        ];

        if (languageId === 'python') {
            return [...commonPatterns, ...pythonPatterns];
        } else if (languageId === 'javascript' || languageId === 'typescript') {
            return [...commonPatterns, ...jsPatterns];
        }

        return commonPatterns;
    }

    /**
     * Algorithm pattern detections
     */
    private isBubbleSort(code: string): boolean {
        const hasNestedLoop = /for.*for/s.test(code);
        const hasSwap = /swap|temp\s*=|std::swap/.test(code);
        const hasArrayComparison = /\[\s*\w+\s*\]\s*[<>]/.test(code);
        const hasArrayAccess = /\[\s*\w+\s*\]/.test(code);
        return hasNestedLoop && hasSwap && hasArrayComparison && hasArrayAccess;
    }

    private isQuickSort(code: string): boolean {
        const hasPivot = /pivot|partition/i.test(code);
        const hasRecursion = this.detectRecursion(code);
        const hasComparison = /[<>]=?/.test(code);
        return hasPivot && hasRecursion && hasComparison;
    }

    private isMergeSort(code: string): boolean {
        const hasMerge = /merge/i.test(code);
        const hasMid = /mid|middle|\/\s*2/.test(code);
        const hasRecursion = this.detectRecursion(code);
        return hasMerge && hasMid && hasRecursion;
    }

    private isHeapSort(code: string): boolean {
        const hasHeapify = /heapify/i.test(code);
        const hasTwoLoops = (code.match(/\bfor\s*\(/g) || []).length >= 2;
        const hasSwap = /swap|temp\s*=/.test(code);
        return hasHeapify && hasTwoLoops && hasSwap;
    }

    private isShellSort(code: string): boolean {
        const hasGap = /\bgap\b/.test(code);
        const hasGapDivision = /gap\s*[/=].*2|gap\s*>>\s*1/.test(code); // gap /= 2 pattern
        const hasNestedLoop = /for.*for/s.test(code);
        const hasWhileInFor = /for.*while/s.test(code);
        return hasGap && hasGapDivision && (hasNestedLoop || hasWhileInFor);
    }

    private isInterpolationSearch(code: string): boolean {
        const hasInterpolation = /interpolation/i.test(code);
        const hasPosCalculation = /pos\s*=.*\*.*\//.test(code); // Formula: low + (target-arr[low])*(high-low)/(arr[high]-arr[low])
        const hasWhileLoop = /\bwhile\s*\(/.test(code);
        return (hasInterpolation || hasPosCalculation) && hasWhileLoop;
    }

    private isExponentialSearch(code: string): boolean {
        const hasExponential = /exponential/i.test(code);
        const hasDoubling = /\*=\s*2|i\s*\*\s*2/.test(code); // i *= 2 pattern
        const hasBinarySearch = /binarySearch|binary/i.test(code);
        return (hasExponential || (hasDoubling && hasBinarySearch));
    }

    private isBSTOperation(code: string): boolean {
        // Require multiple tree-specific terms to avoid false positives
        const hasLeftRight = /\.(left|right)\b/.test(code); // Must be properties, not variables
        const hasTreeNode = /\b(node|root|tree)\b/i.test(code);
        const hasRecursionOrLoop = this.detectRecursion(code) || /\bwhile\s*\(/.test(code);
        const hasComparison = /[<>]=?/.test(code);
        const hasValue = /\.(val|value|data|key)\b/.test(code); // Tree nodes have values
        
        // Exclude patterns that are clearly not BST
        const hasQueue = /\bqueue\b|Queue|shift|enqueue|dequeue/i.test(code);
        const hasHeap = /\bheap\b|minHeap|maxHeap/i.test(code);
        
        if (hasQueue || hasHeap) {
            return false;
        }
        
        // Need properties access AND tree terms AND comparison AND value
        return hasLeftRight && hasTreeNode && hasRecursionOrLoop && hasComparison && hasValue;
    }

    private isDynamicProgramming(code: string): boolean {
        // Only detect DP when there's actual memoization with recursion
        const hasMemoization = /memo|cache|@lru_cache|Map\s*<|HashMap/i.test(code);
        const hasRecursion = this.detectRecursion(code);
        
        // DP with memoization + recursion
        if (hasMemoization && hasRecursion) {
            return true;
        }
        
        // Don't flag nested loops with dp arrays as DP pattern
        // Let the nested loop detection handle it
        return false;
    }

    private isGreedyCoinChange(code: string): boolean {
        // Greedy coin selection: for loop with while inside that decrements amount
        const hasForLoop = /\bfor\s*\(/.test(code);
        const hasWhileWithAmount = /while\s*\(.*amount/.test(code);
        const hasAmountDecrement = /amount\s*[-=]/.test(code);
        const hasCoins = /\bcoins\b/.test(code);
        const isGreedy = hasForLoop && hasWhileWithAmount && hasAmountDecrement && hasCoins;
        
        // Not greedy if it has DP array
        const hasDP = /\bdp\b/.test(code);
        
        return isGreedy && !hasDP;
    }

    private isDPCoinChange(code: string): boolean {
        // DP coin change: for-of (coins) then for (amount)
        const hasDP = /\bdp\b/.test(code);
        const hasCoins = /\bcoins\b/.test(code);
        const hasAmount = /\bamount\b/.test(code);
        const hasForOf = /for\s*\(\s*let\s+\w+\s+of\s+/.test(code);
        const hasNestedFor = /for.*for/s.test(code);
        return hasDP && hasCoins && hasAmount && hasForOf && hasNestedFor;
    }

    private isHuffmanCoding(code: string): boolean {
        const hasHuffman = /huffman/i.test(code);
        const hasFrequency = /frequency|freq/i.test(code);
        const hasMinHeap = /minHeap|heap|priority/i.test(code);
        const hasBuilding = /build|construct/i.test(code);
        return hasHuffman || (hasFrequency && hasMinHeap && hasBuilding);
    }

    private isDijkstra(code: string): boolean {
        const hasDijkstra = /dijkstra/i.test(code);
        const hasDist = /\bdist\b/.test(code);
        const hasVisited = /\bvisited\b/.test(code);
        const hasMinIndex = /minIndex|min.*index/i.test(code);
        const hasNestedLoops = /for.*for/s.test(code);
        return hasDijkstra || (hasDist && hasVisited && hasMinIndex && hasNestedLoops);
    }

    private isBellmanFord(code: string): boolean {
        const hasBellmanFord = /bellman|bellmanFord/i.test(code);
        const hasEdges = /\bedges\b/.test(code);
        const hasVertices = /\bvertices\b/.test(code);
        const hasDist = /\bdist\b/.test(code);
        const hasForWithForOf = /for\s*\([^)]*\)\s*\{[^}]*for\s*\([^)]*of\s+edges/s.test(code);
        return hasBellmanFord || (hasEdges && hasVertices && hasDist && hasForWithForOf);
    }

    private isGraphTraversal(code: string): boolean {
        // Exclude tree-specific patterns (check for .left/.right which are tree properties)
        const isTreeCode = /\.(left|right)\b/.test(code) && /\b(root|node|tree)\b/i.test(code);
        if (isTreeCode) {
            return false; // This is tree traversal, not graph traversal
        }
        
        const hasGraphTerms = /\b(graph|vertex|vertices|edge|adjacency)\b/i.test(code);
        const hasQueue = /queue|Queue|deque/i.test(code);
        const hasStack = /stack|Stack|DFS|BFS/i.test(code);
        const hasVisited = /\bvisited\b/i.test(code);
        
        // Require explicit graph terms, not just queue/stack
        return hasGraphTerms && (hasQueue || hasStack || hasVisited || this.detectRecursion(code));
    }

    /**
     * Advanced recursion detection
     */
    private detectMemoization(code: string): boolean {
        return /memo|cache|@lru_cache|Map\s*<|HashMap|dictionary/.test(code);
    }
    
    /**
     * Detects tree traversal pattern (single recursion on tree structure)
     */
    private isTreeTraversal(code: string): boolean {
        const hasTreeAccess = /\.(left|right|val|value|data)\b/.test(code);
        const hasRecursion = this.detectRecursion(code);
        
        // Check if it's NOT binary recursion (multiple recursive calls)
        const functionNameMatch = code.match(/function\s+(\w+)/);
        if (functionNameMatch) {
            const functionName = functionNameMatch[1];
            const bodyMatch = code.match(/\{([\s\S]*)\}/);
            if (bodyMatch) {
                const body = bodyMatch[1];
                // Remove spread operators and array accesses to avoid false positives
                const cleanBody = body.replace(/\.\.\./g, '').replace(/\[[^\]]*\]/g, '');
                const recursiveCallPattern = new RegExp(functionName + '\\s*\\(', 'g');
                const calls = cleanBody.match(recursiveCallPattern) || [];
                
                // If only 1-2 calls and has tree access, it's likely tree traversal
                if (calls.length <= 2 && hasTreeAccess) {
                    return true;
                }
            }
        }
        
        return false;
    }

    private isTailRecursion(code: string): boolean {
        const functionNameMatch = code.match(/function\s+(\w+)/);
        if (!functionNameMatch) return false;
        
        const functionName = functionNameMatch[1];
        
        // Look for return statements that directly call the function
        const returnPattern = new RegExp(`return\\s+${functionName}\\s*\\(`, 'g');
        const returnMatches = code.match(returnPattern);
        
        if (!returnMatches || returnMatches.length === 0) {
            return false;
        }
        
        // Check if there are any operations after the recursive call (not tail recursive)
        const complexReturnPattern = new RegExp(`return\\s+.*${functionName}\\s*\\([^)]*\\)\\s*[+\\-*/]`, 'g');
        if (complexReturnPattern.test(code)) {
            return false; // Has operations after recursion
        }
        
        return true;
    }

    /**
     * Detects if code has recursion
     */
    private detectRecursion(code: string): boolean {
        // Look for function calls within function definitions
        const functionNameMatch = code.match(/function\s+(\w+)/);
        if (functionNameMatch) {
            const functionName = functionNameMatch[1];
            const functionBody = code.substring(code.indexOf('{'));
            return functionBody.includes(functionName + '(');
        }
        return false;
    }

    /**
     * Checks if recursion follows divide-and-conquer pattern
     */
    private isDivideAndConquer(code: string): boolean {
        // Look for patterns like dividing input in half
        return /\/\s*2|>>>\s*1|\/\/\s*2/.test(code) || 
               /mid|middle/i.test(code);
    }

    /**
     * Checks if it's binary recursion (2 recursive calls)
     */
    private isBinaryRecursion(code: string): boolean {
        const functionNameMatch = code.match(/function\s+(\w+)/);
        if (!functionNameMatch) return false;
        
        const functionName = functionNameMatch[1];
        
        // Check if it's tail recursion first
        if (this.isTailRecursion(code)) {
            return false;
        }
        
        // Look for multiple recursive calls in the same function
        // Match patterns like: func() + func() or func(); func();
        const bodyMatch = code.match(/\{([\s\S]*)\}/);
        if (!bodyMatch) return false;
        
        const body = bodyMatch[1];
        const recursiveCallPattern = new RegExp(functionName + '\\s*\\(', 'g');
        const calls = body.match(recursiveCallPattern) || [];
        
        // Need at least 2 calls in the body (not counting declaration)
        return calls.length >= 2;
    }

    /**
     * Detects binary search pattern
     */
    private isBinarySearch(code: string, languageId?: string): boolean {
        const hasWhileOrFor = /\b(while|for)\s*\(/.test(code);
        const hasMidpoint = /mid|middle|\/\s*2|>>>\s*1/.test(code);
        const hasComparison = /[<>]=?/.test(code);
        const hasLeftRight = /left|right|low|high|start|end/i.test(code);
        
        return hasWhileOrFor && hasMidpoint && hasComparison && hasLeftRight;
    }

    /**
     * Counts array/collection allocations with language support
     */
    private countArrayAllocations(code: string, languageId?: string): number {
        const patterns: RegExp[] = [
            /new\s+\w*\[/g,
            /new\s+Array/g,
            /\[\s*\]/g,
        ];

        // Language-specific patterns
        if (languageId === 'javascript' || languageId === 'typescript') {
            patterns.push(
                /new\s+Map/g,
                /new\s+Set/g,
                /Array\.from/g
            );
        } else if (languageId === 'python') {
            patterns.push(
                /\blist\s*\(/g,
                /\bdict\s*\(/g,
                /\bset\s*\(/g
            );
        } else if (languageId === 'java' || languageId === 'cpp') {
            patterns.push(
                /new\s+List/g,
                /new\s+ArrayList/g,
                /new\s+Vector/g,
                /new\s+HashMap/g
            );
        }

        let count = 0;
        for (const pattern of patterns) {
            const matches = code.match(pattern);
            if (matches) {
                count += matches.length;
            }
        }
        
        return count;
    }
}
