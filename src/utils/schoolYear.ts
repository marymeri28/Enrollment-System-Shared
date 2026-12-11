export function getIncomingSchoolYear(date = new Date()): string {
  const y = date.getFullYear()
  const start = date.getMonth() >= 5 ? y + 1 : y
  return `${start}-${start + 1}`
}

const OPEN_FROM = '12-01'  // MM-DD, repeats every year
const OPEN_UNTIL = '02-31' // included

const manilaDate = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(date) // YYYY-MM-DD

export function getEnrollmentPeriod(date = new Date()) {
  const today = manilaDate(date)
  const year = Number(today.slice(0, 4))
  const monthDay = today.slice(5)
  const crossesNewYear = OPEN_FROM > OPEN_UNTIL

  const startYear = crossesNewYear
    ? (monthDay <= OPEN_UNTIL ? year - 1 : year)
    : (monthDay > OPEN_UNTIL ? year + 1 : year)
  const endYear = crossesNewYear ? startYear + 1 : startYear

  return { start: `${startYear}-${OPEN_FROM}`, end: `${endYear}-${OPEN_UNTIL}` }
}

export function isEnrollmentOpen(date = new Date()): boolean {
  const { start, end } = getEnrollmentPeriod(date)
  const today = manilaDate(date)
  return today >= start && today <= end
}

export const { start: ENROLLMENT_START, end: ENROLLMENT_END } = getEnrollmentPeriod()