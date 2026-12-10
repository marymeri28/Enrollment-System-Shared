## Core Entities

- Document
    
- Teacher
    - *Subject*
    - *Section* (null if not a homeroom teacher)
- TeacherType
    - Homeroom
    - Subject
- Student
    - School Year (XXXX-XXXX)
    - Grade Level (XX)
    - LRN (If applicable)
    - Birth Certificate No. (optional)
    - Last Name
    - First Name
    - Middle Name (optional)
    - Suffix (optional)
    - Sex
    - *Religion*
    - *Place of Birth*
    - *Mother Tongue*
    - isIndigenous (boolean) (if true, specify)
    - *IndigenousTypeId* (optional)
    - IndigenousTypeOthers (optional)
    - Is4PsBeneficiary (boolean)
    - 4PsHouseholdIdNumber (optional)
    - IsSNED (boolean) (if true, choose one in either a1 or a2)
    - IsSNEDPwdID (boolean)
    - *StrandType*
    - *Strand*
    - [*ElectiveCourse*]
    - *Section*
    - [*LastGradeLevelType*] (optional) (balik-aral, ALS)
    - ALSSession (optional) (if yes, choose program) (if no, state the reason)
    - [*ALSSessionProgram*]
    - ALSSessionReason (optional)
    - LastSchoolAttended (optional) (transferee)
    - LastSchoolYearCompleted (optional) (transferee)
    - SchoolID (optional) (transferee)
    - Contact Number
    - Civil Status
    - LearningModality

- Subject
    - [*StrandCategory*]

- Section
    - [*StrandCategory*]

- StrandType
    - Academic
    - TechPro

- Strand
    - ASSH (Formerly HUMSS)
        - *StrandType*
    - BE (Formerly ABM)
        - *StrandType*
    - TechPro (Formerly TVL)
        - *StrandType*
    - STEM
        - *StrandType*

- StrandCategory
    - [CategoryX...]
        - *Strand*
    - ...

- ElectiveCourse
    - *StrandCategory*

- ModalityType
    - *Modalities*
## Supporting Entities

- Religions
- Barangays
- Localities (Municipality or City)
- Provinces
- Country
    - Philippines
- StudentAddress
    - StudentAddressType (Current and Permanent)
- MotherTongues
- IndigenousTypes
- Guardian
- GuardianType
    - Mother
    - Father
    - Guardian
- SNEDTypes
    - Diagnosis (Licensed Medical Specialist) (a1)
    - Manifestations (a2)
- LastGradeLevelType
    -LastGradeLevel
- ModalityType

## Roles

1. Student
2. Teacher
    - Homeroom
    - Subject

## Usecases

1. Assign Subject
    - Can be assign only to subject teachers.

## Scope

- Sections in Academic strand types has a maximum assigned no. of 2 strand categories. While TechPro can exceed 2 strand categories.
- IsSNED can only choose 1 from a1 or a2
