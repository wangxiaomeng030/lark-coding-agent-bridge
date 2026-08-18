import type { AgentFleetAccess } from '../agent/types';
import type { ProfileConfig } from '../config/profile-schema';
import { canRunAdminCommand, type RuntimeControls } from './access';

export function agentFleetAccessForSenders(
  profile: ProfileConfig,
  controls: RuntimeControls,
  senderIds: readonly string[],
): AgentFleetAccess {
  if (
    senderIds.length > 0 &&
    senderIds.every((senderId) => canRunAdminCommand(profile, controls, senderId).ok)
  ) {
    return 'control';
  }
  return 'monitor';
}
