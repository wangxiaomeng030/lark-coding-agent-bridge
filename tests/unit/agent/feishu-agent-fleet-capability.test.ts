import { describe, expect, it } from 'vitest';
import { buildAgentFleetCapability } from '../../../src/agent/feishu-agent-fleet-capability';

describe('Feishu Agent Fleet capability', () => {
  it('is absent unless a Bridge run explicitly grants access', () => {
    expect(buildAgentFleetCapability(undefined)).toBe('');
    expect(buildAgentFleetCapability('none')).toBe('');
  });

  it('grants monitor commands without exposing send commands', () => {
    const prompt = buildAgentFleetCapability('monitor');

    expect(prompt).toContain('wxm-agent-fleet --json monitor M1');
    expect(prompt).toContain('M1/S1');
    expect(prompt).toContain('远程指挥未授权');
    expect(prompt).not.toContain('call M1/S1 send');
  });

  it('grants alias-based session and task control to authorized runs', () => {
    const prompt = buildAgentFleetCapability('control');

    expect(prompt).toContain('call M1/S1 send --prompt');
    expect(prompt).toContain('call M2/T1 send --prompt');
    expect(prompt).toContain('任务没有关联 owner session');
  });
});
