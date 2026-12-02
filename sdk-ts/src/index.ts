/**
 * @agentguard/sdk — TypeScript client for AgentGuard evaluate-then-call flows.
 *
 * @packageDocumentation
 */

export { Guard, evaluate, evaluatePrompt, guardedChatCompletionsCreate, parseAuditLogs } from './client.js'
export { AgentGuardBlockedError, AgentGuardSecurityError } from './errors.js'
export { lastUserMessage } from './messages.js'
export {
  DEFAULT_AGENT_ID,
  DEFAULT_API_URL,
  DEFAULT_TOOL_NAME,
  type AuditLog,
  type ChatMessage,
  type EvaluateRequest,
  type EvaluateResponse,
  type EvaluateStatus,
  type GuardedChatCompletionsOptions,
  type GuardedChatCompletionsParams,
  type GuardedChatCompletionsResult,
  type GuardOptions,
} from './types.js'

export const __version__ = '0.2.0'
