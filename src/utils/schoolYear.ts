export function getIncomingSchoolYear(date= new Date()): string {
    const y= date.getFullYear()
    const start = date.getMonth() >= 5 ? y + 1 : y
    return `${start}-${start + 1}`
}