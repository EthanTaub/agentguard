/**
 * Raised when AgentGuard blocks a request (`status === "blocked"`)
 * or returns an unexpected evaluate status.
 */
export class AgentGuardSecurityError extends Error {
  readonly status: string
  readonly matchedPolicies: string[]
  readonly note?: string
  readonly response?: unknown

  constructor(
    message: string,
    options: {
      status?: string
      matchedPolicies?: string[]
      note?: string
      response?: unknown
    } = {},
  ) {
    super(message)
    this.name = 'AgentGuardSecurityError'
    this.status = options.status ?? 'blocked'
    this.matchedPolicies = options.matchedPolicies ?? []
    this.note = options.note
    this.response = options.response
  }
}

/** @deprecated Prefer {@link AgentGuardSecurityError}. */
export class AgentGuardBlockedError extends AgentGuardSecurityError {
  constructor(message: string, matchedPolicies: string[] = [], note?: string) {
    super(message, { status: 'blocked', matchedPolicies, note })
    this.name = 'AgentGuardBlockedError'
  }
}
