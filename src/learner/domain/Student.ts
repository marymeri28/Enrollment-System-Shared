export type Sex = 'Male' | 'Female'
export type AddressType = 'Current' | 'Permanent'
export type GuardianType = 'Father' | 'Mother' | 'Guardian'
export type EnrollmentStatus = 'enrolled' | 'pending' | 'dropped' | 'transferred'
export type DocKey = 'sf_10' | 'psa' | 'good_moral' | '2x2'

export const DOC_ITEMS: { key: DocKey, label: string }[] = [
    { key: 'sf_10', label: 'SF 10'},
    { key: 'psa', label: 'PSA'},
    { key: 'good_moral', label: 'Good Moral'},
    { key: '2x2', label: '2x2' }
]

export interface StudentAddress {
    type: AddressType
    address: string
    baranggayId: number | null
    baranggayName?: string
    localityId: number | null 
    localityName?: string
    provinceId: number | null
    provinceName?: string
    country: string
}

export interface StudentGuardian {
    guardianType: GuardianType
    lastName: string
    firstName: string
    middleName?: string
    contactNumber?: string
}

export interface Student {
    id: number
    userId: number
    schoolYear: string
    birthCertificateNumber?: string
    lrn?: string
    gradeLevel: 11 | 12
    lastName: string
    firstName: string
    middleName?: string
    suffix?: string
    sex: Sex 
    regionalId: number | null
    regionName?: string
    placeOfBirth: string
    motherTongueId: number | null 
    motherTongueName?: string
    isIndigenous: boolean
    indigenousTypeId: number | null
    indigenousTypeName?: string 
    indigenousTypeOthers?: string 
    is4psBeniciary: boolean
    fourPsHouseholdIdNumber?: string
    strandId: number
    strandCode?: string
    strandType?: 'Academic' | 'TechPro'
    electiveCoursesId: number[]
    sectionId: number | null
    sectionName?: string
    status: EnrollmentStatus
    docs: Record<DocKey, boolean>
    addresses: StudentAddress[]
    guardians: StudentGuardian[]
}
