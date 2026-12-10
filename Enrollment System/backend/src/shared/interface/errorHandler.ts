import { Context } from "hono";
import { HTTPException } from 'hono/http-exception'
import { DomainError } from '../domain/DomainError'

const statusOf = {
    invalid: 400,
    not_found: 404,
    conflict: 409,
    forbidden: 403
} as const 

type ErrorKind = keyof typeof statusOf

export function handleError(err: Error, c: Context) {
    console.error('[Error]', err)

    if(err instanceof DomainError) {
        const status = statusOf[err.kind as ErrorKind] ?? 400
        return c.json({ message: err.message }, status)
    }

    if(err instanceof HTTPException) {
        return c.json({ message: err.message}, err.status)
    }

    return c.json({ message: 'Interval Server Error'}, 500)
}


