import { execFile } from 'child_process';
import util from 'util';
import path from 'path';
import fs from 'fs';

const execFileAsync = util.promisify(execFile);

export interface GitSyncResult {
  success: boolean;
  pushed: boolean;
  commitHash?: string;
  message: string;
  details?: string;
}

/**
 * Automates committing and pushing cms-data.json changes to GitHub origin/main safely without shell interpolation.
 */
export async function commitAndPushCmsData(customMessage?: string): Promise<GitSyncResult> {
  const rootDir = fs.existsSync(path.join(process.cwd(), '.git'))
    ? process.cwd()
    : fs.existsSync(path.join(process.cwd(), '..', '.git'))
    ? path.join(process.cwd(), '..')
    : process.cwd();
  const targetFile = 'cms-data.json';

  try {
    // 1. Check if cms-data.json has changes
    const { stdout: statusOut } = await execFileAsync(
      'git',
      ['status', '--porcelain', targetFile],
      {
        cwd: rootDir,
        timeout: 10000,
      }
    );

    if (!statusOut || !statusOut.trim()) {
      const { stdout: hashOut } = await execFileAsync(
        'git',
        ['rev-parse', '--short', 'HEAD'],
        {
          cwd: rootDir,
          timeout: 5000,
        }
      ).catch(() => ({ stdout: '' }));

      return {
        success: true,
        pushed: false,
        commitHash: hashOut.trim() || undefined,
        message: 'No changes detected in cms-data.json to commit.',
      };
    }

    // 2. Stage the CMS data file
    await execFileAsync('git', ['add', targetFile], { cwd: rootDir, timeout: 10000 });

    // 3. Commit with sanitized single-line timestamp message
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const sanitizedCustom =
      typeof customMessage === 'string'
        ? customMessage.replace(/[\r\n]+/g, ' ').trim().slice(0, 200)
        : '';
    const commitMsg = sanitizedCustom || `chore(cms): auto-publish live updates [${timestamp}]`;
    await execFileAsync('git', ['commit', '-m', commitMsg], {
      cwd: rootDir,
      timeout: 10000,
    });

    // 4. Get the created commit hash
    const { stdout: hashOut } = await execFileAsync(
      'git',
      ['rev-parse', '--short', 'HEAD'],
      {
        cwd: rootDir,
        timeout: 5000,
      }
    );
    const commitHash = hashOut.trim();

    // 5. Push to remote origin main
    const { stdout: pushOut, stderr: pushErr } = await execFileAsync(
      'git',
      ['push', 'origin', 'main'],
      {
        cwd: rootDir,
        timeout: 30000,
      }
    );

    return {
      success: true,
      pushed: true,
      commitHash,
      message: `Successfully committed and pushed to GitHub (${commitHash})!`,
      details: pushOut || pushErr || undefined,
    };
  } catch (error: any) {
    console.error('[Git Auto-Publish Error]:', error);
    return {
      success: false,
      pushed: false,
      message: error?.message || 'Failed to push changes to GitHub.',
      details: error?.stderr || error?.stdout || undefined,
    };
  }
}
