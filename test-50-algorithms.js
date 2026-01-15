const { ComplexityAnalyzer } = require('./out/complexityAnalyzer');

const analyzer = new ComplexityAnalyzer();
let passed = 0;
let failed = 0;
const failures = [];

function test(name, code, expectedTime, expectedPattern) {
    try {
        const result = analyzer.analyze(code);
        const timeMatch = result.timeComplexity === expectedTime;
        const patternMatch = !expectedPattern || result.algorithmPattern === expectedPattern;
        
        if (timeMatch && patternMatch) {
            console.log(`✅ ${name}`);
            passed++;
        } else {
            console.log(`❌ ${name}`);
            console.log(`   Expected: ${expectedTime}${expectedPattern ? ' (' + expectedPattern + ')' : ''}`);
            console.log(`   Got: ${result.timeComplexity}${result.algorithmPattern ? ' (' + result.algorithmPattern + ')' : ''}`);
            failed++;
            failures.push({ name, expected: expectedTime, got: result.timeComplexity });
        }
    } catch (e) {
        console.log(`❌ ERROR: ${name} - ${e.message}`);
        failed++;
        failures.push({ name, expected: expectedTime, got: 'ERROR' });
    }
}

console.log('═══════════════════════════════════════════════');
console.log('  50 ALGORITHM COMPLEXITY TEST SUITE');
console.log('═══════════════════════════════════════════════\n');

// ============= SORTING ALGORITHMS (10) =============
console.log('🔄 SORTING ALGORITHMS:');

test('1. Bubble Sort', 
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
    }`, 'O(n²)', 'Bubble Sort');

test('2. Selection Sort', 
    `function selectionSort(arr) {
        for (let i = 0; i < arr.length; i++) {
            let minIdx = i;
            for (let j = i + 1; j < arr.length; j++) {
                if (arr[j] < arr[minIdx]) minIdx = j;
            }
            let temp = arr[i];
            arr[i] = arr[minIdx];
            arr[minIdx] = temp;
        }
    }`, 'O(n²)');

test('3. Insertion Sort', 
    `function insertionSort(arr) {
        for (let i = 1; i < arr.length; i++) {
            let key = arr[i];
            let j = i - 1;
            while (j >= 0 && arr[j] > key) {
                arr[j + 1] = arr[j];
                j--;
            }
            arr[j + 1] = key;
        }
    }`, 'O(n²)');

test('4. Merge Sort', 
    `function mergeSort(arr) {
        if (arr.length <= 1) return arr;
        const mid = Math.floor(arr.length / 2);
        const left = mergeSort(arr.slice(0, mid));
        const right = mergeSort(arr.slice(mid));
        return merge(left, right);
    }`, 'O(n log n)', 'Merge Sort');

test('5. Quick Sort', 
    `function quickSort(arr) {
        if (arr.length <= 1) return arr;
        const pivot = arr[0];
        const left = arr.filter(x => x < pivot);
        const right = arr.filter(x => x > pivot);
        return [...quickSort(left), pivot, ...quickSort(right)];
    }`, 'O(n log n)', 'Quick Sort');

test('6. Heap Sort', 
    `function heapSort(arr) {
        for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) {
            heapify(arr, arr.length, i);
        }
        for (let i = arr.length - 1; i > 0; i--) {
            let temp = arr[0];
            arr[0] = arr[i];
            arr[i] = temp;
            heapify(arr, i, 0);
        }
    }`, 'O(n log n)');

test('7. Counting Sort', 
    `function countingSort(arr) {
        const max = Math.max(...arr);
        const count = new Array(max + 1).fill(0);
        for (let i = 0; i < arr.length; i++) {
            count[arr[i]]++;
        }
        return count;
    }`, 'O(n)');

test('8. Radix Sort', 
    `function radixSort(arr) {
        const max = Math.max(...arr);
        for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) {
            countingSortByDigit(arr, exp);
        }
    }`, 'O(n)');

test('9. Bucket Sort', 
    `function bucketSort(arr) {
        const buckets = new Array(arr.length);
        for (let i = 0; i < arr.length; i++) {
            buckets[i] = [];
        }
        for (let i = 0; i < arr.length; i++) {
            buckets[Math.floor(arr[i] * arr.length)].push(arr[i]);
        }
        return buckets;
    }`, 'O(n)');

test('10. Shell Sort', 
    `function shellSort(arr) {
        for (let gap = Math.floor(arr.length / 2); gap > 0; gap = Math.floor(gap / 2)) {
            for (let i = gap; i < arr.length; i++) {
                let temp = arr[i];
                let j = i;
                while (j >= gap && arr[j - gap] > temp) {
                    arr[j] = arr[j - gap];
                    j -= gap;
                }
                arr[j] = temp;
            }
        }
    }`, 'O(n log n)');

// ============= SEARCHING ALGORITHMS (5) =============
console.log('\n🔍 SEARCHING ALGORITHMS:');

test('11. Linear Search', 
    `function linearSearch(arr, target) {
        for (let i = 0; i < arr.length; i++) {
            if (arr[i] === target) return i;
        }
        return -1;
    }`, 'O(n)');

test('12. Binary Search', 
    `function binarySearch(arr, target) {
        let left = 0, right = arr.length - 1;
        while (left <= right) {
            let mid = Math.floor((left + right) / 2);
            if (arr[mid] === target) return mid;
            else if (arr[mid] < target) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }`, 'O(log n)', 'Binary Search');

test('13. Jump Search', 
    `function jumpSearch(arr, target) {
        const n = arr.length;
        const step = Math.floor(Math.sqrt(n));
        let prev = 0;
        while (arr[Math.min(step, n) - 1] < target) {
            prev = step;
            step += Math.floor(Math.sqrt(n));
            if (prev >= n) return -1;
        }
        for (let i = prev; i < Math.min(step, n); i++) {
            if (arr[i] === target) return i;
        }
        return -1;
    }`, 'O(n)');

test('14. Interpolation Search', 
    `function interpolationSearch(arr, target) {
        let low = 0, high = arr.length - 1;
        while (low <= high && target >= arr[low] && target <= arr[high]) {
            let pos = low + Math.floor((target - arr[low]) * (high - low) / (arr[high] - arr[low]));
            if (arr[pos] === target) return pos;
            if (arr[pos] < target) low = pos + 1;
            else high = pos - 1;
        }
        return -1;
    }`, 'O(log n)');

test('15. Exponential Search', 
    `function exponentialSearch(arr, target) {
        if (arr[0] === target) return 0;
        let i = 1;
        while (i < arr.length && arr[i] <= target) {
            i *= 2;
        }
        return binarySearch(arr, target, i / 2, Math.min(i, arr.length - 1));
    }`, 'O(log n)');

// ============= DYNAMIC PROGRAMMING (12) =============
console.log('\n💎 DYNAMIC PROGRAMMING:');

test('16. Fibonacci with Memoization', 
    `function fibonacci(n, memo = {}) {
        if (n in memo) return memo[n];
        if (n <= 1) return n;
        memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo);
        return memo[n];
    }`, 'O(n)', 'Dynamic Programming');

test('17. Fibonacci Tabulation', 
    `function fibonacci(n) {
        const dp = new Array(n + 1);
        dp[0] = 0; dp[1] = 1;
        for (let i = 2; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2];
        }
        return dp[n];
    }`, 'O(n)');

test('18. Longest Common Subsequence', 
    `function lcs(s1, s2) {
        const m = s1.length, n = s2.length;
        const dp = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (s1[i - 1] === s2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1] + 1;
                } else {
                    dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
                }
            }
        }
        return dp[m][n];
    }`, 'O(n²)');

test('19. 0/1 Knapsack', 
    `function knapsack(weights, values, capacity) {
        const n = weights.length;
        const dp = Array(n + 1).fill(0).map(() => Array(capacity + 1).fill(0));
        for (let i = 1; i <= n; i++) {
            for (let w = 1; w <= capacity; w++) {
                if (weights[i - 1] <= w) {
                    dp[i][w] = Math.max(dp[i - 1][w], values[i - 1] + dp[i - 1][w - weights[i - 1]]);
                } else {
                    dp[i][w] = dp[i - 1][w];
                }
            }
        }
        return dp[n][capacity];
    }`, 'O(n²)');

test('20. Edit Distance', 
    `function editDistance(s1, s2) {
        const m = s1.length, n = s2.length;
        const dp = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));
        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;
        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (s1[i - 1] === s2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
                }
            }
        }
        return dp[m][n];
    }`, 'O(n²)');

test('21. Coin Change', 
    `function coinChange(coins, amount) {
        const dp = new Array(amount + 1).fill(Infinity);
        dp[0] = 0;
        for (let coin of coins) {
            for (let i = coin; i <= amount; i++) {
                dp[i] = Math.min(dp[i], dp[i - coin] + 1);
            }
        }
        return dp[amount];
    }`, 'O(n)');

test('22. Matrix Chain Multiplication', 
    `function matrixChainOrder(dims) {
        const n = dims.length - 1;
        const dp = Array(n).fill(0).map(() => Array(n).fill(0));
        for (let len = 2; len <= n; len++) {
            for (let i = 0; i < n - len + 1; i++) {
                let j = i + len - 1;
                dp[i][j] = Infinity;
                for (let k = i; k < j; k++) {
                    dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k + 1][j] + dims[i] * dims[k + 1] * dims[j + 1]);
                }
            }
        }
        return dp[0][n - 1];
    }`, 'O(n³)');

test('23. Longest Increasing Subsequence', 
    `function lis(arr) {
        const n = arr.length;
        const dp = new Array(n).fill(1);
        for (let i = 1; i < n; i++) {
            for (let j = 0; j < i; j++) {
                if (arr[i] > arr[j]) {
                    dp[i] = Math.max(dp[i], dp[j] + 1);
                }
            }
        }
        return Math.max(...dp);
    }`, 'O(n²)');

test('24. Rod Cutting', 
    `function rodCutting(prices, n) {
        const dp = new Array(n + 1).fill(0);
        for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= i; j++) {
                dp[i] = Math.max(dp[i], prices[j - 1] + dp[i - j]);
            }
        }
        return dp[n];
    }`, 'O(n²)');

test('25. Maximum Subarray Sum (Kadane)', 
    `function maxSubarraySum(arr) {
        let maxSoFar = arr[0];
        let maxEndingHere = arr[0];
        for (let i = 1; i < arr.length; i++) {
            maxEndingHere = Math.max(arr[i], maxEndingHere + arr[i]);
            maxSoFar = Math.max(maxSoFar, maxEndingHere);
        }
        return maxSoFar;
    }`, 'O(n)');

test('26. Subset Sum', 
    `function subsetSum(arr, sum) {
        const n = arr.length;
        const dp = Array(n + 1).fill(false).map(() => Array(sum + 1).fill(false));
        for (let i = 0; i <= n; i++) dp[i][0] = true;
        for (let i = 1; i <= n; i++) {
            for (let j = 1; j <= sum; j++) {
                if (arr[i - 1] <= j) {
                    dp[i][j] = dp[i - 1][j] || dp[i - 1][j - arr[i - 1]];
                } else {
                    dp[i][j] = dp[i - 1][j];
                }
            }
        }
        return dp[n][sum];
    }`, 'O(n²)');

test('27. Palindrome Partitioning', 
    `function palindromePartition(s) {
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
    }`, 'O(n³)');

// ============= GREEDY ALGORITHMS (8) =============
console.log('\n💰 GREEDY ALGORITHMS:');

test('28. Activity Selection', 
    `function activitySelection(start, finish) {
        const n = start.length;
        let count = 1;
        let lastFinish = finish[0];
        for (let i = 1; i < n; i++) {
            if (start[i] >= lastFinish) {
                count++;
                lastFinish = finish[i];
            }
        }
        return count;
    }`, 'O(n)');

test('29. Fractional Knapsack', 
    `function fractionalKnapsack(values, weights, capacity) {
        const n = values.length;
        const ratio = values.map((v, i) => ({value: v, weight: weights[i], ratio: v / weights[i]}));
        let totalValue = 0;
        for (let i = 0; i < n; i++) {
            if (capacity >= ratio[i].weight) {
                totalValue += ratio[i].value;
                capacity -= ratio[i].weight;
            } else {
                totalValue += ratio[i].ratio * capacity;
                break;
            }
        }
        return totalValue;
    }`, 'O(n)');

test('30. Huffman Coding', 
    `function huffmanCoding(freq) {
        const n = freq.length;
        const minHeap = [];
        for (let i = 0; i < n; i++) {
            minHeap.push({freq: freq[i], left: null, right: null});
        }
        while (minHeap.length > 1) {
            const left = minHeap.shift();
            const right = minHeap.shift();
            const node = {freq: left.freq + right.freq, left, right};
            minHeap.push(node);
        }
        return minHeap[0];
    }`, 'O(n log n)');

test('31. Job Sequencing', 
    `function jobSequencing(jobs, deadlines, profits) {
        const n = jobs.length;
        let result = [];
        for (let i = 0; i < n; i++) {
            for (let j = Math.min(n, deadlines[i]) - 1; j >= 0; j--) {
                if (!result[j]) {
                    result[j] = jobs[i];
                    break;
                }
            }
        }
        return result;
    }`, 'O(n²)');

test('32. Prim\'s MST', 
    `function primMST(graph) {
        const n = graph.length;
        const key = new Array(n).fill(Infinity);
        const mstSet = new Array(n).fill(false);
        key[0] = 0;
        for (let count = 0; count < n - 1; count++) {
            let min = Infinity, minIndex;
            for (let v = 0; v < n; v++) {
                if (!mstSet[v] && key[v] < min) {
                    min = key[v];
                    minIndex = v;
                }
            }
            mstSet[minIndex] = true;
            for (let v = 0; v < n; v++) {
                if (graph[minIndex][v] && !mstSet[v] && graph[minIndex][v] < key[v]) {
                    key[v] = graph[minIndex][v];
                }
            }
        }
    }`, 'O(n²)');

test('33. Kruskal\'s MST', 
    `function kruskalMST(edges, n) {
        edges.sort((a, b) => a.weight - b.weight);
        const parent = Array.from({length: n}, (_, i) => i);
        const result = [];
        for (let edge of edges) {
            if (find(parent, edge.src) !== find(parent, edge.dest)) {
                result.push(edge);
                union(parent, edge.src, edge.dest);
            }
        }
        return result;
    }`, 'O(n log n)');

test('34. Dijkstra\'s Shortest Path', 
    `function dijkstra(graph, src) {
        const n = graph.length;
        const dist = new Array(n).fill(Infinity);
        const visited = new Array(n).fill(false);
        dist[src] = 0;
        for (let count = 0; count < n - 1; count++) {
            let min = Infinity, minIndex;
            for (let v = 0; v < n; v++) {
                if (!visited[v] && dist[v] < min) {
                    min = dist[v];
                    minIndex = v;
                }
            }
            visited[minIndex] = true;
            for (let v = 0; v < n; v++) {
                if (!visited[v] && graph[minIndex][v] && dist[minIndex] !== Infinity 
                    && dist[minIndex] + graph[minIndex][v] < dist[v]) {
                    dist[v] = dist[minIndex] + graph[minIndex][v];
                }
            }
        }
        return dist;
    }`, 'O(n²)');

test('35. Minimum Coins', 
    `function minCoins(coins, amount) {
        let count = 0;
        for (let i = coins.length - 1; i >= 0; i--) {
            while (amount >= coins[i]) {
                amount -= coins[i];
                count++;
            }
        }
        return count;
    }`, 'O(n)');

// ============= GRAPH ALGORITHMS (7) =============
console.log('\n🌐 GRAPH ALGORITHMS:');

test('36. BFS (Breadth-First Search)', 
    `function bfs(graph, start) {
        const visited = new Set();
        const queue = [start];
        while (queue.length > 0) {
            const vertex = queue.shift();
            if (!visited.has(vertex)) {
                visited.add(vertex);
                for (const neighbor of graph[vertex]) {
                    if (!visited.has(neighbor)) {
                        queue.push(neighbor);
                    }
                }
            }
        }
        return visited;
    }`, 'O(V + E)', 'Graph Traversal (BFS/DFS)');

test('37. DFS (Depth-First Search)', 
    `function dfs(graph, start, visited = new Set()) {
        visited.add(start);
        for (const neighbor of graph[start]) {
            if (!visited.has(neighbor)) {
                dfs(graph, neighbor, visited);
            }
        }
        return visited;
    }`, 'O(V + E)');

test('38. Topological Sort', 
    `function topologicalSort(graph) {
        const visited = new Set();
        const stack = [];
        function dfsUtil(v) {
            visited.add(v);
            for (const neighbor of graph[v]) {
                if (!visited.has(neighbor)) {
                    dfsUtil(neighbor);
                }
            }
            stack.push(v);
        }
        for (const vertex in graph) {
            if (!visited.has(vertex)) {
                dfsUtil(vertex);
            }
        }
        return stack.reverse();
    }`, 'O(V + E)');

test('39. Cycle Detection (Undirected)', 
    `function hasCycle(graph) {
        const visited = new Set();
        function dfs(v, parent) {
            visited.add(v);
            for (const neighbor of graph[v]) {
                if (!visited.has(neighbor)) {
                    if (dfs(neighbor, v)) return true;
                } else if (neighbor !== parent) {
                    return true;
                }
            }
            return false;
        }
        for (const vertex in graph) {
            if (!visited.has(vertex)) {
                if (dfs(vertex, -1)) return true;
            }
        }
        return false;
    }`, 'O(V + E)');

test('40. Bellman-Ford', 
    `function bellmanFord(edges, vertices, src) {
        const dist = new Array(vertices).fill(Infinity);
        dist[src] = 0;
        for (let i = 1; i < vertices; i++) {
            for (let edge of edges) {
                if (dist[edge.src] !== Infinity && dist[edge.src] + edge.weight < dist[edge.dest]) {
                    dist[edge.dest] = dist[edge.src] + edge.weight;
                }
            }
        }
        return dist;
    }`, 'O(V + E)');

test('41. Floyd-Warshall', 
    `function floydWarshall(graph) {
        const n = graph.length;
        const dist = graph.map(row => [...row]);
        for (let k = 0; k < n; k++) {
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < n; j++) {
                    if (dist[i][k] + dist[k][j] < dist[i][j]) {
                        dist[i][j] = dist[i][k] + dist[k][j];
                    }
                }
            }
        }
        return dist;
    }`, 'O(n³)');

test('42. Strongly Connected Components', 
    `function kosaraju(graph) {
        const visited = new Set();
        const stack = [];
        function dfs1(v) {
            visited.add(v);
            for (const neighbor of graph[v]) {
                if (!visited.has(neighbor)) {
                    dfs1(neighbor);
                }
            }
            stack.push(v);
        }
        for (const vertex in graph) {
            if (!visited.has(vertex)) {
                dfs1(vertex);
            }
        }
        return stack;
    }`, 'O(V + E)');

// ============= TREE ALGORITHMS (5) =============
console.log('\n🌳 TREE ALGORITHMS:');

test('43. Binary Tree Traversal (Inorder)', 
    `function inorderTraversal(root) {
        if (!root) return [];
        const result = [];
        result.push(...inorderTraversal(root.left));
        result.push(root.val);
        result.push(...inorderTraversal(root.right));
        return result;
    }`, 'O(n)');

test('44. Binary Tree Level Order', 
    `function levelOrder(root) {
        if (!root) return [];
        const result = [];
        const queue = [root];
        while (queue.length > 0) {
            const node = queue.shift();
            result.push(node.val);
            if (node.left) queue.push(node.left);
            if (node.right) queue.push(node.right);
        }
        return result;
    }`, 'O(n)');

test('45. BST Insert', 
    `function insert(root, key) {
        if (!root) return {val: key, left: null, right: null};
        if (key < root.val) {
            root.left = insert(root.left, key);
        } else if (key > root.val) {
            root.right = insert(root.right, key);
        }
        return root;
    }`, 'O(log n) average, O(n) worst', 'Binary Search Tree Operation');

test('46. Tree Height', 
    `function height(root) {
        if (!root) return 0;
        return 1 + Math.max(height(root.left), height(root.right));
    }`, 'O(n)');

test('47. Lowest Common Ancestor', 
    `function lca(root, p, q) {
        if (!root || root === p || root === q) return root;
        const left = lca(root.left, p, q);
        const right = lca(root.right, p, q);
        if (left && right) return root;
        return left || right;
    }`, 'O(n)');

// ============= MISCELLANEOUS (3) =============
console.log('\n⚡ MISCELLANEOUS:');

test('48. Two Pointer Technique', 
    `function twoSum(arr, target) {
        let left = 0, right = arr.length - 1;
        while (left < right) {
            const sum = arr[left] + arr[right];
            if (sum === target) return [left, right];
            else if (sum < target) left++;
            else right--;
        }
        return [-1, -1];
    }`, 'O(n)');

test('49. Sliding Window', 
    `function maxSumSubarray(arr, k) {
        let maxSum = 0, windowSum = 0;
        for (let i = 0; i < k; i++) {
            windowSum += arr[i];
        }
        maxSum = windowSum;
        for (let i = k; i < arr.length; i++) {
            windowSum = windowSum - arr[i - k] + arr[i];
            maxSum = Math.max(maxSum, windowSum);
        }
        return maxSum;
    }`, 'O(n)');

test('50. Fast & Slow Pointers (Cycle Detection)', 
    `function hasCycle(head) {
        let slow = head, fast = head;
        while (fast && fast.next) {
            slow = slow.next;
            fast = fast.next.next;
            if (slow === fast) return true;
        }
        return false;
    }`, 'O(n)');

// ============= RESULTS =============
console.log('\n═══════════════════════════════════════════════');
console.log(`   TEST RESULTS: ${passed}/50 passed, ${failed}/50 failed`);
console.log(`   Success Rate: ${Math.round(passed/50*100)}%`);
console.log('═══════════════════════════════════════════════');

if (failed > 0) {
    console.log('\n❌ FAILED TESTS:');
    failures.forEach((f, i) => {
        console.log(`   ${i + 1}. ${f.name}`);
        console.log(`      Expected: ${f.expected}, Got: ${f.got}`);
    });
}

process.exit(failed > 0 ? 1 : 0);
