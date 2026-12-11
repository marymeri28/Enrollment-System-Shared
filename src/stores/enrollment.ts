import { defineStore } from 'pinia'
import { reactive, watch } from 'vue'
import { getIncomingSchoolYear } from '@/utils/schoolYear'
import { isValidContact, isValidLRN } from '@/utils/validators'

export const useEnrollmentStore = defineStore('enrollment', () => {
  const defaults = {
    schoolYear: getIncomingSchoolYear(),
    gradeLevel: '', 
    lrn: '',
    lastName: '', 
    firstName: '', 
    middleName: '', 
    noMiddle: false,
    suffix: '', 
    hasSuffix: false,
    birthdate: '', 
    age: '', 
    sex: '', 
    religion: '',
    isIP: '', 
    ipSpecify: '', 
    isPWD: '', 
    pwdSpecify: '',
    address: '', 
    fathersName: '', 
    mothersMaiden: '', 
    legalGuardian: '',
    contactNum: '', email: '',
    strand: '',
    status:''
  }

  const saved = JSON.parse(sessionStorage.getItem('enrollment') ?? '{}')
  const form = reactive<typeof defaults>({ ...defaults, ...saved })
  const errors = reactive<Record<string, string>>({})

  watch(form, () => sessionStorage.setItem('enrollment', JSON.stringify(form)))

  function validate(): boolean {
    errors.schoolYear = /^\d{4}-\d{4}$/.test(form.schoolYear) ? '' : 'Use the format 2027-2028'
    errors.gradeLevel = ['11', '12'].includes(form.gradeLevel) ? '' : 'Enter 11 or 12'
    errors.lrn = !form.lrn || isValidLRN(form.lrn) ? '' : 'LRN must be 12 digits'
    errors.lastName = form.lastName.trim() ? '' : 'Enter last name'
    errors.firstName = form.firstName.trim() ? '' : 'Enter first name'
    errors.middleName = form.noMiddle || form.middleName.trim() ? '' : 'Enter middle name or tick the box'
    errors.suffix = !form.hasSuffix || form.suffix.trim() ? '' : 'Enter suffix or untick the box'
    errors.birthdate = form.birthdate ? '' : 'Select your birthdate'
    errors.sex = form.sex ? '' : 'Select sex'
    errors.religion = form.religion ? '' : 'Select a religion'
    errors.isIP = form.isIP ? '' : 'Select Yes or No'
    errors.ipSpecify = form.isIP === 'Yes' && !form.ipSpecify.trim() ? 'Please specify' : ''
    errors.isPWD = form.isPWD ? '' : 'Select Yes or No'
    errors.pwdSpecify = form.isPWD === 'Yes' && !form.pwdSpecify.trim() ? 'Please specify' : ''
    errors.address = form.address.trim() ? '' : 'Enter current address'
    errors.fathersName = form.fathersName.trim() ? '' : "Enter father's name"
    errors.mothersMaiden = form.mothersMaiden.trim() ? '' : "Enter mother's maiden name"
    errors.legalGuardian = form.legalGuardian.trim() ? '' : "Enter legal guardian's name"
    errors.contactNum = isValidContact(form.contactNum) ? '' : 'Use the format 09XX-XXX-XXXX'

    const first = Object.keys(errors).find((k) => errors[k])
    if (first) document.getElementById(first)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return !first
  }

  return { form, errors, validate }
})