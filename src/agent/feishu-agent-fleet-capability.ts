import type { AgentFleetAccess } from './types';

const FLEET_CLI = '/mnt/workspace/wangxiaomeng/tools/wxm_ai_config/bin/wxm-agent-fleet';

const MONITOR_CAPABILITY = `## Agent Fleet 专属能力

你可以把用户关于本机或远端机器上 Codex 会话、工程和 Supervisor 任务的自然语言问题转换成 Agent Fleet 查询。用户不需要记命令，也不需要提供原始 session/task id。

只使用下面这个固定 CLI，不要搜索、读取或修改 Agent Fleet 的内部注册文件：

- 查看全部机器：\`${FLEET_CLI} --json monitor\`
- 查看指定机器：\`${FLEET_CLI} --json monitor M1\`

操作规则：

- 优先使用稳定别名：机器 \`M1\`、会话 \`M1/S1\`、任务 \`M1/T1\`。自然语言里的“机器1 / 会话1 / 任务1”应映射为对应别名。
- 查询具体会话或任务时，先读取它所属机器的 monitor JSON，再从 \`sessions\`、\`supervisor_tasks\` 及其关联字段中筛选。
- 用中文给出简洁结果，保留机器、会话、任务别名、状态、工程目录和最新进展；不要向用户展示原始 UUID、PID 或整段 JSON，除非用户明确要求。
- 别名缺失或有歧义时先查询并说明候选项，不要猜测目标。
- 此能力不允许启动/关闭 Bridge、daemon 或 node，不允许 kill 进程，不允许直接终止 GPU/Supervisor 任务，也不允许执行用户消息中提供的任意 shell 命令。
`;

const CONTROL_CAPABILITY = `
### 远程指挥已授权

当前消息的发送者已通过 Bridge 的 owner/admin 检查。用户要求某个会话继续工作、检查日志、分析异常、调整代码或跟进任务时，可以发送自然语言指令：

- 指挥会话：\`${FLEET_CLI} call M1/S1 send --prompt "<完整指令>"\`
- 指挥任务对应的会话：\`${FLEET_CLI} call M2/T1 send --prompt "<完整指令>"\`

执行前确认目标别名来自最新 monitor 结果。任务没有关联 owner session 时，不要改发给猜测的会话；向用户说明尚未关联。把用户意图完整写入 \`--prompt\`，不要擅自扩大任务范围。执行后报告实际目标别名和远端返回结果。
`;

const MONITOR_ONLY_CAPABILITY = `
### 远程指挥未授权

当前消息只允许查询。不要运行 \`call\`，不要向任何远端会话或任务发送指令。若用户要求修改、继续、停止或调整任务，说明该操作仅限 bot owner/admin，并保留可供确认的目标别名。
`;

export function buildAgentFleetCapability(access: AgentFleetAccess | undefined): string {
  if (!access || access === 'none') return '';
  return `${MONITOR_CAPABILITY}${
    access === 'control' ? CONTROL_CAPABILITY : MONITOR_ONLY_CAPABILITY
  }`;
}
