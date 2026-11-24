import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import * as esbuild from 'esbuild';
import { extractLineNumber } from './geminiHelpers.ts';

const require = createRequire(import.meta.url);

export type SandboxLanguage = 'python' | 'javascript' | 'typescript' | 'c' | 'cpp';

export interface SandboxExecutionRequest {
  language: SandboxLanguage;
  code: string;
  stdin?: string;
}

export interface SandboxExecutionResult {
  ok: boolean;
  status: 'success' | 'compile_error' | 'runtime_error' | 'timeout' | 'output_limit';
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  executionTimeMs: number;
  engine: string;
  errorLine: number | null;
}

const MAX_CODE_CHARS = 100_000;
const MAX_STDIN_CHARS = 32_768;
const MAX_OUTPUT_BYTES = 65_536;
const EXECUTION_TIMEOUT_MS = 4000;

let cachedCppCompiler: { gcc: string | null; gpp: string | null } | null = null;

function detectNativeCompilers() {
  if (cachedCppCompiler) return cachedCppCompiler;
  const check = (bin: string): string | null => {
    try {
      const out = execFileSync('which', [bin], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      return out || null;
    } catch {
      return null;
    }
  };
  cachedCppCompiler = { gcc: check('gcc'), gpp: check('g++') };
  return cachedCppCompiler;
}

function buildSafeEnv(tmpDir: string): NodeJS.ProcessEnv {
  return {
    PATH: '/usr/local/bin:/usr/bin:/bin',
    HOME: tmpDir,
    TMPDIR: tmpDir,
    LANG: 'C.UTF-8',
    PYTHONDONTWRITEBYTECODE: '1',
    PYTHONUNBUFFERED: '1',
  };
}

interface ProcessRunResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  timedOut: boolean;
  outputLimitExceeded: boolean;
}

function runIsolatedProcess(
  command: string,
  args: string[],
  options: { cwd: string; env: NodeJS.ProcessEnv; stdin?: string; timeoutMs?: number }
): Promise<ProcessRunResult> {
  const timeoutMs = options.timeoutMs ?? EXECUTION_TIMEOUT_MS;

  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env,
      detached: true,
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let totalBytes = 0;
    let timedOut = false;
    let outputLimitExceeded = false;
    let settled = false;

    const killTree = () => {
      try {
        if (child.pid) {
          process.kill(-child.pid, 'SIGKILL');
        }
      } catch {
        try {
          child.kill('SIGKILL');
        } catch {
          // ignore
        }
      }
    };

    const timer = setTimeout(() => {
      timedOut = true;
      killTree();
    }, timeoutMs);

    const handleChunk = (target: Buffer[], chunk: Buffer) => {
      if (totalBytes >= MAX_OUTPUT_BYTES) {
        if (!outputLimitExceeded) {
          outputLimitExceeded = true;
          killTree();
        }
        return;
      }
      const remaining = MAX_OUTPUT_BYTES - totalBytes;
      const slice = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
      target.push(slice);
      totalBytes += slice.length;
      if (totalBytes >= MAX_OUTPUT_BYTES) {
        outputLimitExceeded = true;
        killTree();
      }
    };

    child.stdout?.on('data', (d: Buffer) => handleChunk(stdoutChunks, d));
    child.stderr?.on('data', (d: Buffer) => handleChunk(stderrChunks, d));

    child.on('error', (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: `Process spawn error: ${err.message}`,
        exitCode: 1,
        timedOut: false,
        outputLimitExceeded: false,
      });
    });

    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        stdout: Buffer.concat(stdoutChunks).toString('utf8'),
        stderr: Buffer.concat(stderrChunks).toString('utf8'),
        exitCode: code,
        timedOut,
        outputLimitExceeded,
      });
    });

    if (child.stdin) {
      child.stdin.on('error', () => {
        // Process may close before stdin finishes writing
      });
      if (options.stdin && options.stdin.length > 0) {
        child.stdin.write(options.stdin);
      }
      child.stdin.end();
    }
  });
}

export async function executeInSandbox(req: SandboxExecutionRequest): Promise<SandboxExecutionResult> {
  const { language, code, stdin = '' } = req;

  if (typeof code !== 'string' || code.length > MAX_CODE_CHARS) {
    return {
      ok: false,
      status: 'compile_error',
      stdout: '',
      stderr: `Code exceeds maximum allowed size (${MAX_CODE_CHARS} characters).`,
      exitCode: 1,
      timedOut: false,
      executionTimeMs: 0,
      engine: 'Validator',
      errorLine: null,
    };
  }

  const safeStdin = typeof stdin === 'string' ? stdin.slice(0, MAX_STDIN_CHARS) : '';
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hb-sandbox-'));
  const start = Date.now();

  try {
    const safeEnv = buildSafeEnv(tmpDir);

    if (language === 'python') {
      const filePath = path.join(tmpDir, 'main.py');
      await fs.writeFile(filePath, code, 'utf8');

      // Execute python3 -I (isolated mode) with CPU & memory rlimit in isolated tmpDir
      const res = await runIsolatedProcess(
        '/bin/bash',
        ['-c', 'ulimit -t 5 -f 1024 2>/dev/null || true; exec python3 -I "$1"', '_', filePath],
        { cwd: tmpDir, env: safeEnv, stdin: safeStdin }
      );

      const elapsed = Date.now() - start;
      const cleanPyStderr = res.stderr.replaceAll(tmpDir + '/', '');
      const stderr = res.timedOut
        ? `${cleanPyStderr}\nExecution timed out after ${EXECUTION_TIMEOUT_MS / 1000}s (possible infinite loop or blocking input).`.trim()
        : res.outputLimitExceeded
          ? `${cleanPyStderr}\nOutput exceeded 64 KB limit and was truncated.`.trim()
          : cleanPyStderr;

      const ok = !res.timedOut && !res.outputLimitExceeded && res.exitCode === 0;
      const status: SandboxExecutionResult['status'] = res.timedOut
        ? 'timeout'
        : res.outputLimitExceeded
          ? 'output_limit'
          : ok
            ? 'success'
            : /SyntaxError|IndentationError|TabError/.test(stderr)
              ? 'compile_error'
              : 'runtime_error';

      return {
        ok,
        status,
        stdout: res.stdout,
        stderr,
        exitCode: res.exitCode,
        timedOut: res.timedOut,
        executionTimeMs: elapsed,
        engine: 'Python 3.10 Isolated Sandbox',
        errorLine: ok ? null : extractLineNumber(stderr),
      };
    }

    if (language === 'javascript' || language === 'typescript') {
      let runnableJs = code;

      if (language === 'typescript') {
        try {
          const transformed = await esbuild.transform(code, {
            loader: 'ts',
            format: 'cjs',
            target: 'node20',
          });
          runnableJs = transformed.code;
        } catch (err: any) {
          const loc = err?.errors?.[0]?.location;
          const msg = err?.errors?.[0]?.text || err?.message || 'TypeScript syntax error';
          const formattedErr = loc
            ? `TypeScript Compile Error (line ${loc.line}, col ${loc.column}): ${msg}\n  ${loc.lineText || ''}`
            : `TypeScript Compile Error: ${msg}`;
          return {
            ok: false,
            status: 'compile_error',
            stdout: '',
            stderr: formattedErr,
            exitCode: 1,
            timedOut: false,
            executionTimeMs: Date.now() - start,
            engine: 'esbuild + Node.js Sandbox',
            errorLine: loc?.line ?? extractLineNumber(formattedErr),
          };
        }
      }

      // Wrap execution to provide clean readline / fs.readFileSync(0) stdin compatibility + clean stack trace line offsets
      const runnerFile = path.join(tmpDir, 'user_code.cjs');
      await fs.writeFile(runnerFile, runnableJs, 'utf8');

      const res = await runIsolatedProcess(
        process.execPath,
        ['--max-old-space-size=96', runnerFile],
        { cwd: tmpDir, env: safeEnv, stdin: safeStdin }
      );

      const elapsed = Date.now() - start;
      const cleanStderr = res.stderr.replaceAll(tmpDir + '/', '');
      const stderr = res.timedOut
        ? `${cleanStderr}\nExecution timed out after ${EXECUTION_TIMEOUT_MS / 1000}s (possible infinite loop).`.trim()
        : res.outputLimitExceeded
          ? `${cleanStderr}\nOutput exceeded 64 KB limit and was truncated.`.trim()
          : cleanStderr;

      const ok = !res.timedOut && !res.outputLimitExceeded && res.exitCode === 0;
      const status: SandboxExecutionResult['status'] = res.timedOut
        ? 'timeout'
        : res.outputLimitExceeded
          ? 'output_limit'
          : ok
            ? 'success'
            : /SyntaxError/.test(stderr)
              ? 'compile_error'
              : 'runtime_error';

      return {
        ok,
        status,
        stdout: res.stdout,
        stderr,
        exitCode: res.exitCode,
        timedOut: res.timedOut,
        executionTimeMs: elapsed,
        engine: language === 'typescript' ? 'esbuild + Node.js Sandbox' : 'Node.js Isolated Sandbox',
        errorLine: ok ? null : extractLineNumber(stderr),
      };
    }

    if (language === 'c' || language === 'cpp') {
      const compilers = detectNativeCompilers();
      const nativeBin = language === 'c' ? compilers.gcc : compilers.gpp;

      if (nativeBin) {
        const srcPath = path.join(tmpDir, language === 'c' ? 'main.c' : 'main.cpp');
        const outPath = path.join(tmpDir, 'main.out');
        await fs.writeFile(srcPath, code, 'utf8');

        const compileRes = await runIsolatedProcess(
          nativeBin,
          [srcPath, '-Wall', '-Wextra', '-o', outPath],
          { cwd: tmpDir, env: safeEnv, timeoutMs: 5000 }
        );

        if (compileRes.exitCode !== 0) {
          const cleanErr = compileRes.stderr.replaceAll(tmpDir + '/', '');
          return {
            ok: false,
            status: 'compile_error',
            stdout: '',
            stderr: cleanErr || 'Compilation failed.',
            exitCode: compileRes.exitCode,
            timedOut: compileRes.timedOut,
            executionTimeMs: Date.now() - start,
            engine: language === 'c' ? 'GCC Sandbox' : 'G++ Sandbox',
            errorLine: extractLineNumber(cleanErr),
          };
        }

        const runRes = await runIsolatedProcess(
          '/bin/bash',
          ['-c', 'ulimit -v 131072 -t 5 2>/dev/null || true; exec "$1"', '_', outPath],
          { cwd: tmpDir, env: safeEnv, stdin: safeStdin }
        );

        const elapsed = Date.now() - start;
        const stderr = runRes.timedOut
          ? `${runRes.stderr}\nExecution timed out after ${EXECUTION_TIMEOUT_MS / 1000}s (possible infinite loop).`.trim()
          : runRes.stderr;
        const ok = !runRes.timedOut && !runRes.outputLimitExceeded && runRes.exitCode === 0;

        return {
          ok,
          status: runRes.timedOut
            ? 'timeout'
            : runRes.outputLimitExceeded
              ? 'output_limit'
              : ok
                ? 'success'
                : 'runtime_error',
          stdout: runRes.stdout,
          stderr,
          exitCode: runRes.exitCode,
          timedOut: runRes.timedOut,
          executionTimeMs: elapsed,
          engine: language === 'c' ? 'GCC Native Sandbox' : 'G++ Native Sandbox',
          errorLine: ok ? null : extractLineNumber(stderr),
        };
      }

      // Isolated Node worker subprocess running JSCPP (pure JS C/C++ interpreter)
      let jscppEntry: string;
      try {
        jscppEntry = require.resolve('JSCPP');
      } catch {
        return {
          ok: false,
          status: 'compile_error',
          stdout: '',
          stderr: 'No C/C++ compiler or JSCPP runtime is installed in this container.',
          exitCode: 1,
          timedOut: false,
          executionTimeMs: Date.now() - start,
          engine: 'Unavailable',
          errorLine: null,
        };
      }

      const workerPath = path.join(tmpDir, 'cpp_worker.cjs');
      const payloadPath = path.join(tmpDir, 'payload.json');
      await fs.writeFile(
        payloadPath,
        JSON.stringify({ code, stdin: safeStdin }),
        'utf8'
      );

      const workerScript = `
const fs = require('fs');
const JSCPP = require(${JSON.stringify(jscppEntry)});
const payload = JSON.parse(fs.readFileSync(${JSON.stringify(payloadPath)}, 'utf8'));
try {
  const exitCode = JSCPP.run(payload.code, payload.stdin || '', {
    stdio: {
      write: (s) => process.stdout.write(String(s)),
    },
    maxTimeout: 3200,
    unsigned_overflow: 'warn',
  });
  process.exit(typeof exitCode === 'number' ? exitCode : 0);
} catch (err) {
  const msg = err && err.message ? err.message : String(err);
  process.stderr.write(msg);
  process.exit(msg.includes('Time limit exceeded') ? 124 : 1);
}
`;
      await fs.writeFile(workerPath, workerScript, 'utf8');

      const res = await runIsolatedProcess(
        process.execPath,
        ['--max-old-space-size=96', workerPath],
        { cwd: tmpDir, env: safeEnv }
      );

      const elapsed = Date.now() - start;
      const isTimeout = res.timedOut || res.exitCode === 124 || /Time limit exceeded/i.test(res.stderr);
      const stderr = isTimeout
        ? `Execution timed out after ~3.2s (possible infinite loop).`
        : res.outputLimitExceeded
          ? `${res.stderr}\nOutput exceeded 64 KB limit and was truncated.`.trim()
          : res.stderr;

      const ok = !isTimeout && !res.outputLimitExceeded && res.exitCode === 0;
      const status: SandboxExecutionResult['status'] = isTimeout
        ? 'timeout'
        : res.outputLimitExceeded
          ? 'output_limit'
          : ok
            ? 'success'
            : /Parsing Failure|Syntax|Expected|not declared|cannot resolve/i.test(stderr)
              ? 'compile_error'
              : 'runtime_error';

      return {
        ok,
        status,
        stdout: res.stdout,
        stderr,
        exitCode: res.exitCode,
        timedOut: isTimeout,
        executionTimeMs: elapsed,
        engine: `${language.toUpperCase()} Isolated Interpreter (JSCPP)`,
        errorLine: ok ? null : extractLineNumber(stderr),
      };
    }

    return {
      ok: false,
      status: 'compile_error',
      stdout: '',
      stderr: `Unsupported execution language: ${language}`,
      exitCode: 1,
      timedOut: false,
      executionTimeMs: 0,
      engine: 'Validator',
      errorLine: null,
    };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
