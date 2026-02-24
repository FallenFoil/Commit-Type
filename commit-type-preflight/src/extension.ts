import * as vscode from 'vscode';


export function activate(context: vscode.ExtensionContext) {
const commitTypes: vscode.QuickPickItem[] = [
        { label: '✨ feat',      description: 'A new feature',                  detail: 'feat' },
        { label: '🐛 fix',       description: 'A bug fix',                      detail: 'fix' },
        { label: '♻️ refactor',  description: 'Code refactoring',               detail: 'refactor' },
        { label: '🚑 hotfix',    description: 'Critical fix for production',    detail: 'hotfix' },
        { label: '📝 docs',      description: 'Documentation changes',          detail: 'docs' },
        { label: '🎨 style',     description: 'Code style/formatting changes',  detail: 'style' },
        { label: '🧪 test',      description: 'Adding or updating tests',       detail: 'test' },
        { label: '🔧 chore',     description: 'Maintenance and housekeeping',   detail: 'chore' },
        { label: '⚡ perf',      description: 'Performance improvements',       detail: 'perf' },
        { label: '🚀 ci',        description: 'CI/CD pipeline changes',         detail: 'ci' },
        { label: '📦 build',     description: 'Build system or dependencies',   detail: 'build' },
        { label: '⏪ revert',    description: 'Revert a previous commit',       detail: 'revert' },
    ];

    const disposable = vscode.commands.registerCommand('git.commit', async (...args: unknown[]) => {
        const gitExtension = vscode.extensions.getExtension('vscode.git')?.exports;
        if (!gitExtension) {
            vscode.window.showErrorMessage('Git extension not found.');
            return;
        }

        const api = gitExtension.getAPI(1);
        if (!api || api.repositories.length === 0) {
            vscode.window.showErrorMessage('No Git repository found.');
            return;
        }

        const repo = api.repositories[0];

        // Show the commit type picker
        const selected = await vscode.window.showQuickPick(commitTypes, {
            placeHolder: 'Select the commit type',
            title: 'Conventional Commit Type',
        });

        if (!selected) {
            // User cancelled — abort the commit
            return;
        }

        const commitType = selected.detail;
        const currentMessage = repo.inputBox.value?.trim() || '';

        if (!currentMessage) {
            vscode.window.showWarningMessage('Please enter a commit message in the Source Control input box.');
            return;
        }

        // Avoid double-prefixing if the user already typed a prefix
        const prefixPattern = /^(feat|fix|refactor|hotfix):\s*/i;
        const cleanMessage = currentMessage.replace(prefixPattern, '');

        // Update the input box with the prefixed message
        repo.inputBox.value = `${commitType}: ${cleanMessage}`;

        // Execute the original commit via the git API
        try {
            await repo.commit(repo.inputBox.value);
            repo.inputBox.value = '';
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`Commit failed: ${errorMessage}`);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
