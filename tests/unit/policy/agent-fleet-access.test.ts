import { describe, expect, it } from 'vitest';
import { createDefaultProfileConfig } from '../../../src/config/profile-schema';
import { agentFleetAccessForSenders } from '../../../src/policy/agent-fleet-access';

const baseProfile = createDefaultProfileConfig({
  agentKind: 'claude',
  accounts: {
    app: { id: 'cli_test', secret: '${APP_SECRET}', tenant: 'feishu' },
  },
});

const profile = {
  ...baseProfile,
  access: {
    ...baseProfile.access,
    allowedUsers: ['ou_user'],
    allowedChats: [],
    admins: ['ou_admin'],
  },
};

const controls = {
  botOwnerId: 'ou_owner',
  ownerRefreshState: 'ok' as const,
};

describe('Agent Fleet access for a Feishu message batch', () => {
  it('allows control for owner and admin messages', () => {
    expect(agentFleetAccessForSenders(profile, controls, ['ou_owner'])).toBe('control');
    expect(agentFleetAccessForSenders(profile, controls, ['ou_admin'])).toBe('control');
  });

  it('limits ordinary allowed users to monitoring', () => {
    expect(agentFleetAccessForSenders(profile, controls, ['ou_user'])).toBe('monitor');
  });

  it('requires every sender in a merged batch to be owner or admin', () => {
    expect(agentFleetAccessForSenders(profile, controls, ['ou_owner', 'ou_user'])).toBe(
      'monitor',
    );
    expect(agentFleetAccessForSenders(profile, controls, [])).toBe('monitor');
  });
});
