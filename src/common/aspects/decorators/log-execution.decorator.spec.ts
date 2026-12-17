import { Logger } from '@nestjs/common';
import { LogExecution } from './log-execution.decorator';

class Dummy {
  @LogExecution({ logResult: true })
  sum(a: number, b: number): number {
    return a + b;
  }

  @LogExecution()
  async asyncOk(): Promise<string> {
    return 'ok';
  }

  @LogExecution()
  withSecret(_payload: { title: string; token: string }): string {
    return 'safe';
  }

  @LogExecution()
  fail(): void {
    throw new Error('boom');
  }

  @LogExecution()
  async asyncFail(): Promise<void> {
    throw new Error('async boom');
  }
}

describe('@LogExecution aspect', () => {
  let debugSpy: jest.SpyInstance;
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  const dummy = new Dummy();

  beforeEach(() => {
    debugSpy = jest.spyOn(Logger.prototype, 'debug').mockImplementation();
    logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });
  afterEach(() => jest.restoreAllMocks());

  it('keeps the original return value and logs success', () => {
    expect(dummy.sum(2, 3)).toBe(5);
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('✓ sum'));
  });

  it('supports async methods', async () => {
    await expect(dummy.asyncOk()).resolves.toBe('ok');
    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('✓ asyncOk'));
  });

  it('redacts sensitive fields configured in environment variables', () => {
    expect(dummy.withSecret({ title: 'Roca', token: 'super-secret-123' })).toBe('safe');
    expect(debugSpy).toHaveBeenCalledWith(expect.stringContaining('[REDACTED]'));
    expect(debugSpy).not.toHaveBeenCalledWith(expect.stringContaining('super-secret-123'));
  });

  it('logs and re-throws sync errors', () => {
    expect(() => dummy.fail()).toThrow('boom');
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('✗ fail'));
  });

  it('logs and re-throws async errors', async () => {
    await expect(dummy.asyncFail()).rejects.toThrow('async boom');
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('✗ asyncFail'));
  });
});
