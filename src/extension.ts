import * as vscode from 'vscode';
import { ComplexityAnalyzer } from './complexityAnalyzer';

let statusBarItem: vscode.StatusBarItem;
let outputChannel: vscode.OutputChannel;
let diagnosticCollection: vscode.DiagnosticCollection;
let decorationTypes: Map<string, vscode.TextEditorDecorationType>;
let analysisTimeout: any;
const DEBOUNCE_MS = 1000; // Wait 1 second after typing stops

export function activate(context: vscode.ExtensionContext) {
    console.log('🚀 Code Complexity Analyzer is now active!');

    // Create diagnostic collection for warnings
    diagnosticCollection = vscode.languages.createDiagnosticCollection('complexity');
    context.subscriptions.push(diagnosticCollection);

    // Initialize decoration types map
    decorationTypes = new Map();

    // Create status bar item
    statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    statusBarItem.command = 'extension.analyzeComplexity';
    statusBarItem.show();
    context.subscriptions.push(statusBarItem);

    // Create output channel
    outputChannel = vscode.window.createOutputChannel('Code Complexity');
    context.subscriptions.push(outputChannel);

    // Register manual analysis command
    const disposable = vscode.commands.registerCommand('extension.analyzeComplexity', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('No active editor found!');
            return;
        }
        analyzeCode(editor, true);
    });

    context.subscriptions.push(disposable);

    // Register CodeLens provider for inline complexity display
    const codeLensProvider = new ComplexityCodeLensProvider();
    context.subscriptions.push(
        vscode.languages.registerCodeLensProvider(
            ['javascript', 'typescript', 'python', 'java', 'cpp', 'c'],
            codeLensProvider
        )
    );

    // Real-time analysis on text change (debounced)
    vscode.workspace.onDidChangeTextDocument(event => {
        const editor = vscode.window.activeTextEditor;
        if (editor && event.document === editor.document) {
            if (analysisTimeout) {
                clearTimeout(analysisTimeout);
            }
            analysisTimeout = setTimeout(() => {
                if (vscode.window.activeTextEditor?.document === event.document) {
                    analyzeCode(editor, false);
                }
            }, DEBOUNCE_MS);
        }
    }, null, context.subscriptions);

    // Analyze on file save (only if code is valid)
    vscode.workspace.onDidSaveTextDocument(document => {
        const editor = vscode.window.activeTextEditor;
        if (editor && editor.document === document) {
            // Check if code has syntax errors before analyzing
            if (hasNoSyntaxErrors(document)) {
                analyzeCode(editor, false);
                // Show success message on save
                const statusMsg = vscode.window.setStatusBarMessage('✅ Code analyzed successfully', 2000);
                context.subscriptions.push(statusMsg);
            } else {
                // Clear complexity indicators when there are errors
                updateStatusBar('⚠️ Fix Errors', 'low');
                const statusMsg = vscode.window.setStatusBarMessage('⚠️ Fix syntax errors before complexity analysis', 3000);
                context.subscriptions.push(statusMsg);
            }
        }
    }, null, context.subscriptions);

    // Update when switching editors
    vscode.window.onDidChangeActiveTextEditor(editor => {
        if (editor) {
            analyzeCode(editor, false);
        }
    }, null, context.subscriptions);

    // Analyze current file on activation
    if (vscode.window.activeTextEditor) {
        analyzeCode(vscode.window.activeTextEditor, false);
    }
}

function analyzeCode(editor: vscode.TextEditor, showOutput: boolean) {
    const document = editor.document;
    const selection = editor.selection;
    const code = selection.isEmpty 
        ? document.getText() 
        : document.getText(selection);
    
    if (!code.trim()) {
        updateStatusBar('⚪ No Code', 'low');
        return;
    }

    // For manual analysis, always run even if there are errors
    // For automatic analysis, this is called only after validation
    if (!showOutput && !hasNoSyntaxErrors(document)) {
        // Don't update for automatic triggers if there are errors
        return;
    }

    const languageId = document.languageId;
    const analyzer = new ComplexityAnalyzer();
    const result = analyzer.analyze(code, languageId);

    // Update status bar with color coding
    updateStatusBar(result.timeComplexity, result.confidence);

    // Add decorations
    addInlineDecorations(editor, result, selection.isEmpty);

    // Add diagnostics for high complexity
    updateDiagnostics(document, result);

    // Show detailed output only on manual trigger
    if (showOutput) {
        showDetailedOutput(result, languageId, code);
        
        const emoji = getComplexityEmoji(result.timeComplexity);
        vscode.window.showInformationMessage(
            `${emoji} Time: ${result.timeComplexity} | Space: ${result.spaceComplexity}`,
            'View Details'
        ).then(selection => {
            if (selection === 'View Details') {
                outputChannel.show();
            }
        });
    }
}

function showDetailedOutput(result: any, languageId: string, code: string) {
    outputChannel.clear();
    outputChannel.appendLine('╔═══════════════════════════════════════════════════════════╗');
    outputChannel.appendLine('║          📊 CODE COMPLEXITY ANALYSIS REPORT              ║');
    outputChannel.appendLine('╚═══════════════════════════════════════════════════════════╝');
    outputChannel.appendLine('');
    outputChannel.appendLine('  ✅ Code validated - No syntax errors');
    outputChannel.appendLine('');
    
    const emoji = getComplexityEmoji(result.timeComplexity);
    const rating = getComplexityRating(result.timeComplexity);
    
    outputChannel.appendLine(`  ${emoji} Overall Rating: ${rating}`);
    outputChannel.appendLine('  ─────────────────────────────────────────────────────────');
    outputChannel.appendLine(`  ⏱️  Time Complexity:  ${result.timeComplexity}`);
    outputChannel.appendLine(`  💾 Space Complexity: ${result.spaceComplexity}`);
    outputChannel.appendLine(`  🎯 Confidence Level: ${result.confidence.toUpperCase()}`);
    outputChannel.appendLine(`  📄 Language: ${languageId}`);
    
    if (result.algorithmPattern) {
        outputChannel.appendLine(`  🔍 Pattern Detected: ${result.algorithmPattern}`);
    }
    
    outputChannel.appendLine('');
    outputChannel.appendLine('  📈 Analysis Breakdown:');
    outputChannel.appendLine('  ─────────────────────────────────────────────────────────');
    result.details.forEach((detail: string) => {
        outputChannel.appendLine(`     ${detail}`);
    });
    
    outputChannel.appendLine('');
    outputChannel.appendLine('  💡 Performance Tips:');
    outputChannel.appendLine('  ─────────────────────────────────────────────────────────');
    const tips = getOptimizationTips(result.timeComplexity);
    tips.forEach(tip => {
        outputChannel.appendLine(`     • ${tip}`);
    });
    
    outputChannel.appendLine('');
    outputChannel.appendLine(`  📊 Analyzed ${code.split('\n').length} lines of ${languageId} code`);
    outputChannel.appendLine('  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    outputChannel.appendLine('');
    
    outputChannel.show(true);
}

function addInlineDecorations(editor: vscode.TextEditor, result: any, isFullFile: boolean) {
    // Clear old decorations
    decorationTypes.forEach(decoration => decoration.dispose());
    decorationTypes.clear();

    const color = getComplexityColor(result.timeComplexity);
    const emoji = getComplexityEmoji(result.timeComplexity);
    
    const decorationType = vscode.window.createTextEditorDecorationType({
        after: {
            contentText: ` ${emoji} ${result.timeComplexity} │ 💾 ${result.spaceComplexity}`,
            color: color,
            fontWeight: 'bold',
            margin: '0 0 0 3em',
            fontStyle: 'italic'
        },
        backgroundColor: `${color}10`,
        border: `2px solid ${color}30`,
        borderRadius: '4px'
    });

    decorationTypes.set('main', decorationType);

    if (isFullFile) {
        // Decorate the first line
        const firstLine = editor.document.lineAt(0);
        editor.setDecorations(decorationType, [{ range: firstLine.range }]);
    } else {
        // Decorate the selection
        editor.setDecorations(decorationType, [{ range: editor.selection }]);
    }
}

function updateStatusBar(complexity: string, confidence: string) {
    const emoji = getComplexityEmoji(complexity);
    
    statusBarItem.text = `${emoji} ${complexity}`;
    statusBarItem.tooltip = `⏱️ Time Complexity: ${complexity}\n🎯 Confidence: ${confidence.toUpperCase()}\n\n💡 Click to view detailed analysis (Ctrl+Shift+C)`;
    
    // Set background color based on complexity severity
    if (complexity.includes('2^n') || complexity.includes('n!')) {
        statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
    } else if (complexity.includes('n³')) {
        statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
    } else if (complexity.includes('n²')) {
        statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
    } else {
        statusBarItem.backgroundColor = undefined;
    }
}

function getComplexityColor(complexity: string): string {
    if (complexity.includes('O(1)')) return '#00FF88'; // Bright Green
    if (complexity.includes('O(log n)')) return '#7FFF00'; // Chartreuse
    if (complexity.includes('O(n)') && !complexity.includes('²') && !complexity.includes('³')) return '#FFD700'; // Gold
    if (complexity.includes('O(n log n)')) return '#FFA500'; // Orange
    if (complexity.includes('O(n²)')) return '#FF6347'; // Tomato
    if (complexity.includes('O(n³)')) return '#FF4500'; // OrangeRed
    if (complexity.includes('O(2^n)')) return '#FF0000'; // Red
    if (complexity.includes('O(n!)')) return '#DC143C'; // Crimson
    return '#FFFFFF'; // White
}

function getComplexityEmoji(complexity: string): string {
    if (complexity.includes('O(1)')) return '🟢';
    if (complexity.includes('O(log n)')) return '🟢';
    if (complexity.includes('O(n)') && !complexity.includes('²') && !complexity.includes('³')) return '🟡';
    if (complexity.includes('O(n log n)')) return '🟠';
    if (complexity.includes('O(n²)')) return '🔴';
    if (complexity.includes('O(n³)')) return '🔴';
    if (complexity.includes('O(2^n)')) return '🚨';
    if (complexity.includes('O(n!)')) return '⛔';
    return '⚪';
}

function getComplexityRating(complexity: string): string {
    if (complexity.includes('O(1)')) return '⭐⭐⭐⭐⭐ EXCELLENT';
    if (complexity.includes('O(log n)')) return '⭐⭐⭐⭐⭐ EXCELLENT';
    if (complexity.includes('O(n)') && !complexity.includes('²') && !complexity.includes('³')) return '⭐⭐⭐⭐ GOOD';
    if (complexity.includes('O(n log n)')) return '⭐⭐⭐ FAIR';
    if (complexity.includes('O(n²)')) return '⭐⭐ POOR';
    if (complexity.includes('O(n³)')) return '⭐ VERY POOR';
    if (complexity.includes('O(2^n)')) return '💀 CRITICAL';
    if (complexity.includes('O(n!)')) return '💀💀 CATASTROPHIC';
    return '❓ UNKNOWN';
}

function getOptimizationTips(complexity: string): string[] {
    if (complexity.includes('O(n!)') || complexity.includes('O(2^n)')) {
        return [
            'Consider using dynamic programming or memoization',
            'Look for greedy algorithm alternatives',
            'Try to reduce the problem size with pruning',
            'Consider approximation algorithms if exact solution is not required'
        ];
    }
    if (complexity.includes('O(n³)')) {
        return [
            'Look for opportunities to reduce nested loops',
            'Consider using hash maps for faster lookups',
            'Try matrix multiplication optimization techniques',
            'Profile the code to find the actual bottleneck'
        ];
    }
    if (complexity.includes('O(n²)')) {
        return [
            'Consider using sorting + two pointers technique',
            'Use hash maps or sets for O(1) lookups',
            'Try divide and conquer approach',
            'Look for ways to eliminate one loop'
        ];
    }
    if (complexity.includes('O(n log n)')) {
        return [
            'This is generally acceptable for most use cases',
            'For small datasets, consider simpler O(n) solutions',
            'If sorting, ensure you need the sorted order'
        ];
    }
    return [
        'Current complexity is acceptable for most use cases',
        'Profile with real data to identify actual bottlenecks',
        'Focus on code readability and maintainability'
    ];
}

function updateDiagnostics(document: vscode.TextDocument, result: any) {
    const diagnostics: vscode.Diagnostic[] = [];

    // Critical complexity warning
    if (result.timeComplexity.includes('O(2^n)') || result.timeComplexity.includes('O(n!)')) {
        const diagnostic = new vscode.Diagnostic(
            new vscode.Range(0, 0, 0, document.lineAt(0).text.length),
            `⚠️ CRITICAL: Exponential time complexity ${result.timeComplexity} detected. This will be extremely slow for large inputs!`,
            vscode.DiagnosticSeverity.Error
        );
        diagnostic.source = 'Complexity Analyzer';
        diagnostics.push(diagnostic);
    }
    // High complexity warning
    else if (result.timeComplexity.includes('O(n³)')) {
        const diagnostic = new vscode.Diagnostic(
            new vscode.Range(0, 0, 0, document.lineAt(0).text.length),
            `⚠️ High time complexity detected: ${result.timeComplexity}. Consider optimizing for better performance.`,
            vscode.DiagnosticSeverity.Warning
        );
        diagnostic.source = 'Complexity Analyzer';
        diagnostics.push(diagnostic);
    }
    // Moderate complexity hint
    else if (result.timeComplexity.includes('O(n²)')) {
        const diagnostic = new vscode.Diagnostic(
            new vscode.Range(0, 0, 0, document.lineAt(0).text.length),
            `💡 Quadratic complexity ${result.timeComplexity}. May be slow for large datasets. Consider optimization if needed.`,
            vscode.DiagnosticSeverity.Information
        );
        diagnostic.source = 'Complexity Analyzer';
        diagnostics.push(diagnostic);
    }

    diagnosticCollection.set(document.uri, diagnostics);
}

// CodeLens Provider for inline complexity display
class ComplexityCodeLensProvider implements vscode.CodeLensProvider {
    provideCodeLenses(document: vscode.TextDocument): vscode.CodeLens[] {
        const codeLenses: vscode.CodeLens[] = [];
        const code = document.getText();
        
        if (!code.trim()) {
            return codeLenses;
        }

        const languageId = document.languageId;
        const analyzer = new ComplexityAnalyzer();
        const result = analyzer.analyze(code, languageId);

        // Add CodeLens at the top of the file
        const topOfDocument = new vscode.Range(0, 0, 0, 0);
        const emoji = getComplexityEmoji(result.timeComplexity);
        
        codeLenses.push(
            new vscode.CodeLens(topOfDocument, {
                title: `${emoji} ${result.timeComplexity} │ 💾 ${result.spaceComplexity} │ 🎯 ${result.confidence}`,
                command: 'extension.analyzeComplexity',
                tooltip: 'Click to view detailed complexity analysis'
            })
        );

        return codeLenses;
    }
}

function hasNoSyntaxErrors(document: vscode.TextDocument): boolean {
    // Get all diagnostics for the current document
    const diagnostics = vscode.languages.getDiagnostics(document.uri);
    
    // Check if there are any error-level diagnostics from language services
    const hasErrors = diagnostics.some(diagnostic => {
        // Only consider errors (not warnings or info)
        // Ignore our own complexity analyzer diagnostics
        return diagnostic.severity === vscode.DiagnosticSeverity.Error &&
               diagnostic.source !== 'Complexity Analyzer';
    });
    
    return !hasErrors;
}

export function deactivate() {
    // Clean up decorations
    decorationTypes.forEach(decoration => decoration.dispose());
    decorationTypes.clear();
}
