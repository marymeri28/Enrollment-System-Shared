import nodemailer from 'nodemailer'

// Create the Gmail transporter only if SMTP_USER is set; otherwise use dev preview mode
const transporter = process.env.SMTP_USER ? nodemailer.createTransport({
    service: 'https://gmail.com',
    port: 465,
    secure: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS, // 16-character Google App Password
    },
}) : null


/**
 * Generates a cryptographically random password with at least
 * one uppercase letter, one lowercase letter, and one digit.
 * Assumes length is 3 or more.
 */


export function generateRandomPassword(length = 12): string {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const lower = 'abcdefghijklmnopqrstuvwxyz'
    const digits = '23456789' // 0 and 1 are left out to avoid confusion with O and l
    const all = upper + lower + digits

    // First half picks the characters, second half shuffles them
    const bytes = new Uint32Array(length * 2)
    crypto.getRandomValues(bytes)

    // Guarantee one character from each group
    const chars = [
        upper[bytes[0]! % upper.length]!,
        lower[bytes[1]! % lower.length]!,
        digits[bytes[2]! % digits.length]!,
    ]

    // Fill the remaining positions from the full set
    for (let i = 3; i < length; i++) chars.push(all[bytes[i]! % all.length]!)

    // Fisher-Yates shuffle so the first three aren't always upper, lower, digit
    for (let i = chars.length - 1; i > 0; i--) {
        const j = bytes[length + i]! % (i + 1)
        ;[chars[i], chars[j]] = [chars[j]!, chars[i]!]
    }

    return chars.join('')
}

/**
 * Sends an enrollment email.
 * If email isn't configured, prints a plain-text preview to the console.
 */


export async function sendEnrollmentEmail(to: string, subject: string, html: string) {
    if (!transporter) {
        // Strip HTML tags so the preview is readable
        console.log(`\n[DEV EMAIL PREVIEW -> ${to}]\nSubject: ${subject}\n${html.replace(/<[^>]+>/g, '')}\n`)
        return
    }

    await transporter.sendMail({
        from: `"MCCNHS" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
    })
}

/**
 * Generates a cryptographically random 6-digit numeric PIN (100000–999999).
 */
export function generateVerificationPin(): string {
  const array = new Uint32Array(1)
  crypto.getRandomValues(array)
  const pin = 100000 + (array[0]! % 900000)
  return String(pin)
}

/**
 * Emails the 6-digit verification PIN (valid for 10 minutes) to the student.
 */
export async function sendVerificationPinEmail(to: string, pin: string) {
  await sendEnrollmentEmail(
    to,
    `${pin} is your MCCNHS Verification PIN`,
    `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #172554; margin-top: 0;">MCCNHS ComEs Enrollment Verification</h2>
        <p>Use the 6-digit PIN below to verify your email address:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 16px; background: #eff6ff; color: #172554; border-radius: 6px; margin: 16px 0;">
          ${pin}
        </div>
        <p style="font-size: 13px; color: #555;">This PIN expires in <strong>10 minutes</strong>. Do not share this code with anyone.</p>
      </div>
    `
  )
}