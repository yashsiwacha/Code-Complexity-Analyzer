// ❌ INVALID CODE - Will NOT analyze until errors are fixed

function bubbleSort(arr) {
    for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr.length - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                let temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp
            }  // Missing semicolon above - syntax error!
        }
    }
    return arr
}  // Missing semicolon above

// Try saving this file - you'll see:
// ⚠️ Fix syntax errors before complexity analysis

// Now fix the errors by adding semicolons and save again!
