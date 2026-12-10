export type DomainErrorKind = 'invalid' | 'not_found' | 'conflict' | 'forbidden'

export class DomainError extends Error {
  readonly kind: DomainErrorKind

  constructor(kind: DomainErrorKind, message: string) {
    super(message)
    this.name = 'DomainError'
    this.kind = kind
  }
}
