export interface Student {
  id: string;
  name: string;
  grade: string;
  studentID: string;
  parentGuardian: string;
  phone: string;
  email: string;
  status: 'Active' | 'Inactive';
  type: 'Boarder' | 'Day Scholar' | 'Sponsored';
  admissionDate: string;
  schoolId: string;
  admissionNumber?: string;
  dateOfBirth?: string;
  gender?: 'Male' | 'Female';
  previousSchool?: string;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  qualification: string;
  status: 'Active' | 'Inactive';
  hireDate: string;
  schoolId: string;
}

export interface Classroom {
  id: string;
  name: string;
  grade: string;
  teacherId: string;
  teacherName: string;
  studentCount: number;
  schoolId: string;
  students: Student[];
}

export interface StudentFee {
  id: string;
  studentId: string;
  studentName: string;
  grade: string;
  term: string;
  payable: number;
  collected: number;
  balance: number;
  schoolId: string;
  paid?: boolean;
  lastPayment?: string;
  receipts?: Payment[];
}

export interface Payment {
  id: string;
  date: string;
  amount: number;
  mode: 'Cash' | 'Bank Transfer' | 'Mobile Money';
  receipt: string;
}

export interface Expense {
  id: string;
  category: string;
  term1: number;
  term2: number;
  term3: number;
  schoolId: string;
}

export interface File {
  id: string;
  name: string;
  type: string;
  uploadedBy: string;
  uploadedDate: string;
  schoolId?: string;
  classroomId?: string;
}

export interface StudentDocument {
  id: string;
  studentId: string;
  schoolId: string;
  documentType: 'Result' | 'Letter' | 'Medical' | 'Receipt' | 'Other';
  fileName: string;
  uploadDate: string;
  uploadedBy: string;
  confidential: boolean;
}

export interface FeeStructure {
  id: string;
  schoolId: string;
  grade: string;
  boarderAmount: number;
  dayScholarAmount: number;
  sponsoredAmount: number;
  effectiveDate: string;
  components: FeeComponent[];
}

export interface FeeComponent {
  id: string;
  name: string;
  amount: number;
  percentage: number;
}

export interface StudentDiscount {
  id: string;
  studentId: string;
  schoolId: string;
  discountType: 'Sibling' | 'Scholarship' | 'Sponsor' | 'Hardship';
  percentage: number;
  amount: number;
  startDate: string;
  expiryDate: string;
  reason: string;
  approvedBy: string;
}

export interface AnnualSummary {
  id: string;
  schoolId: string;
  year: number;
  totalFeesPayable: number;
  totalFeesCollected: number;
  totalExpenses: number;
  netProfit: number;
  collectionRate: number;
  studentCount: number;
}

export interface School {
  id: string;
  name: string;
  level: 'Primary' | 'Junior' | 'Secondary';
}

// Schools
export const SCHOOLS: School[] = [
  { id: 'mara-primary', name: 'Mara Primary', level: 'Primary' },
  // { id: 'mara-junior', name: 'Mara Junior', level: 'Junior' },
  { id: 'mara-high', name: 'Mara High', level: 'Secondary' },
];

// Students - Mixed across schools
export const STUDENTS: Student[] = [
  // Mara High
  {
    id: 's1',
    name: 'Abby Johnson',
    grade: 'Grade 10',
    studentID: 'MH-2024-001',
    parentGuardian: 'John Johnson',
    phone: '0712345678',
    email: 'abby@email.com',
    status: 'Active',
    type: 'Boarder',
    admissionDate: '2022-01-15',
    schoolId: 'mara-high',
  },
  {
    id: 's2',
    name: 'April Smith',
    grade: 'Grade 9',
    studentID: 'MH-2024-002',
    parentGuardian: 'Mary Smith',
    phone: '0723456789',
    email: 'april@email.com',
    status: 'Active',
    type: 'Day Scholar',
    admissionDate: '2023-01-20',
    schoolId: 'mara-high',
  },
  {
    id: 's3',
    name: 'Elizabeth Brown',
    grade: 'Grade 12',
    studentID: 'MH-2024-003',
    parentGuardian: 'Robert Brown',
    phone: '0734567890',
    email: 'elizabeth@email.com',
    status: 'Active',
    type: 'Sponsored',
    admissionDate: '2021-01-10',
    schoolId: 'mara-high',
  },
  {
    id: 's4',
    name: 'Eric Davis',
    grade: 'Grade 8',
    studentID: 'MH-2024-004',
    parentGuardian: 'Sarah Davis',
    phone: '0745678901',
    email: 'eric@email.com',
    status: 'Active',
    type: 'Boarder',
    admissionDate: '2023-02-01',
    schoolId: 'mara-high',
  },
  {
    id: 's5',
    name: 'Jennifer Wilson',
    grade: 'Grade 10',
    studentID: 'MH-2024-005',
    parentGuardian: 'Michael Wilson',
    phone: '0756789012',
    email: 'jennifer@email.com',
    status: 'Active',
    type: 'Day Scholar',
    admissionDate: '2022-06-15',
    schoolId: 'mara-high',
  },
  {
    id: 's6',
    name: 'Kevin Martinez',
    grade: 'Grade 11',
    studentID: 'MH-2024-006',
    parentGuardian: 'Carlos Martinez',
    phone: '0767890123',
    email: 'kevin@email.com',
    status: 'Active',
    type: 'Boarder',
    admissionDate: '2021-09-01',
    schoolId: 'mara-high',
  },
  // Mara Junior
  {
    id: 's7',
    name: 'Lucy Anderson',
    grade: 'Class 6',
    studentID: 'MJ-2024-001',
    parentGuardian: 'James Anderson',
    phone: '0778901234',
    email: 'lucy@email.com',
    status: 'Active',
    type: 'Day Scholar',
    admissionDate: '2022-01-15',
    schoolId: 'mara-primary',
  },
  {
    id: 's8',
    name: 'Mark Thompson',
    grade: 'Class 7',
    studentID: 'MJ-2024-002',
    parentGuardian: 'David Thompson',
    phone: '0789012345',
    email: 'mark@email.com',
    status: 'Active',
    type: 'Boarder',
    admissionDate: '2023-01-20',
    schoolId: 'mara-primary',
  },
  {
    id: 's9',
    name: 'Nancy Garcia',
    grade: 'Class 6',
    studentID: 'MJ-2024-003',
    parentGuardian: 'Pedro Garcia',
    phone: '0790123456',
    email: 'nancy@email.com',
    status: 'Active',
    type: 'Sponsored',
    admissionDate: '2021-01-10',
    schoolId: 'mara-primary',
  },
  {
    id: 's10',
    name: 'Oliver Lee',
    grade: 'Class 8',
    studentID: 'MJ-2024-004',
    parentGuardian: 'Linda Lee',
    phone: '0701234567',
    email: 'oliver@email.com',
    status: 'Active',
    type: 'Day Scholar',
    admissionDate: '2022-06-15',
    schoolId: 'mara-primary',
  },
  // Mara Primary
  {
    id: 's11',
    name: 'Patricia White',
    grade: 'Class 4',
    studentID: 'MP-2024-001',
    parentGuardian: 'Thomas White',
    phone: '0702345678',
    email: 'patricia@email.com',
    status: 'Active',
    type: 'Day Scholar',
    admissionDate: '2022-01-15',
    schoolId: 'mara-primary',
  },
  {
    id: 's12',
    name: 'Quinn Harris',
    grade: 'Class 5',
    studentID: 'MP-2024-002',
    parentGuardian: 'George Harris',
    phone: '0703456789',
    email: 'quinn@email.com',
    status: 'Active',
    type: 'Boarder',
    admissionDate: '2023-01-20',
    schoolId: 'mara-primary',
  },
  {
    id: 's13',
    name: 'Rachel Martin',
    grade: 'Class 3',
    studentID: 'MP-2024-003',
    parentGuardian: 'Paul Martin',
    phone: '0704567890',
    email: 'rachel@email.com',
    status: 'Active',
    type: 'Day Scholar',
    admissionDate: '2021-01-10',
    schoolId: 'mara-primary',
  },
];

// Classrooms
export const CLASSROOMS: Classroom[] = [
  {
    id: 'c1',
    name: 'Form 4A',
    grade: 'Grade 10',
    teacherId: 'teacher1',
    teacherName: 'Mr. Kamau',
    studentCount: 35,
    schoolId: 'mara-high',
    students: STUDENTS.filter(s => s.grade === 'Grade 10' && s.schoolId === 'mara-high'),
  },
  {
    id: 'c2',
    name: 'Form 4B',
    grade: 'Grade 10',
    teacherId: 'teacher2',
    teacherName: 'Ms. Wanjiru',
    studentCount: 32,
    schoolId: 'mara-high',
    students: STUDENTS.filter(s => s.grade === 'Grade 10' && s.schoolId === 'mara-high'),
  },
  {
    id: 'c3',
    name: 'Form 3A',
    grade: 'Grade 9',
    teacherId: 'teacher3',
    teacherName: 'Mr. Omondi',
    studentCount: 38,
    schoolId: 'mara-high',
    students: STUDENTS.filter(s => s.grade === 'Grade 9' && s.schoolId === 'mara-high'),
  },
  {
    id: 'c4',
    name: 'Class 6A',
    grade: 'Class 6',
    teacherId: 'teacher4',
    teacherName: 'Mrs. Nyambura',
    studentCount: 40,
    schoolId: 'mara-primary',
    students: STUDENTS.filter(s => s.grade === 'Class 6' && s.schoolId === 'mara-primary'),
  },
  {
    id: 'c5',
    name: 'Class 6B',
    grade: 'Class 6',
    teacherId: 'teacher5',
    teacherName: 'Mr. Kipchoge',
    studentCount: 38,
    schoolId: 'mara-primary',
    students: STUDENTS.filter(s => s.grade === 'Class 6' && s.schoolId === 'mara-primary'),
  },
  {
    id: 'c6',
    name: 'Class 4A',
    grade: 'Class 4',
    teacherId: 'teacher6',
    teacherName: 'Miss. Kariuki',
    studentCount: 42,
    schoolId: 'mara-primary',
    students: STUDENTS.filter(s => s.grade === 'Class 4' && s.schoolId === 'mara-primary'),
  },
];

// Student Fees
export const STUDENT_FEES: StudentFee[] = [
  {
    id: 'fee1',
    studentId: 's1',
    studentName: 'Abby Johnson',
    grade: 'Grade 10',
    term: 'Term 1',
    payable: 125000,
    collected: 125000,
    balance: 0,
    schoolId: 'mara-high',
    paid: true,
    lastPayment: '2024-02-15',
    receipts: [
      { id: 'r1', date: '2024-02-15', amount: 125000, mode: 'Bank Transfer', receipt: 'BT-001' },
    ],
  },
  {
    id: 'fee2',
    studentId: 's2',
    studentName: 'April Smith',
    grade: 'Grade 9',
    term: 'Term 1',
    payable: 95000,
    collected: 50000,
    balance: 45000,
    schoolId: 'mara-high',
    paid: false,
    receipts: [
      { id: 'r2', date: '2024-01-20', amount: 50000, mode: 'Mobile Money', receipt: 'MM-001' },
    ],
  },
  {
    id: 'fee3',
    studentId: 's3',
    studentName: 'Elizabeth Brown',
    grade: 'Grade 12',
    term: 'Term 1',
    payable: 0,
    collected: 0,
    balance: 0,
    schoolId: 'mara-high',
    paid: true,
    receipts: [],
  },
  {
    id: 'fee4',
    studentId: 's4',
    studentName: 'Eric Davis',
    grade: 'Grade 8',
    term: 'Term 1',
    payable: 120000,
    collected: 120000,
    balance: 0,
    schoolId: 'mara-high',
    paid: true,
    lastPayment: '2024-02-10',
    receipts: [
      { id: 'r3', date: '2024-02-10', amount: 120000, mode: 'Cash', receipt: 'CASH-001' },
    ],
  },
  {
    id: 'fee5',
    studentId: 's5',
    studentName: 'Jennifer Wilson',
    grade: 'Grade 10',
    term: 'Term 1',
    payable: 95000,
    collected: 0,
    balance: 95000,
    schoolId: 'mara-high',
    paid: false,
    receipts: [],
  },
  {
    id: 'fee6',
    studentId: 's7',
    studentName: 'Lucy Anderson',
    grade: 'Class 6',
    term: 'Term 1',
    payable: 55000,
    collected: 55000,
    balance: 0,
    schoolId: 'mara-primary',
    paid: true,
    lastPayment: '2024-02-12',
    receipts: [
      { id: 'r4', date: '2024-02-12', amount: 55000, mode: 'Bank Transfer', receipt: 'BT-002' },
    ],
  },
];

// Expenses
export const EXPENSES: Expense[] = [
  {
    id: 'exp1',
    category: 'Bulk Shopping',
    term1: 180000,
    term2: 165000,
    term3: 170000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp2',
    category: 'Gas',
    term1: 45000,
    term2: 48000,
    term3: 42000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp3',
    category: 'Salaries/Deductions',
    term1: 650000,
    term2: 650000,
    term3: 650000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp4',
    category: 'Internet',
    term1: 25000,
    term2: 25000,
    term3: 25000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp5',
    category: 'School Supplies',
    term1: 95000,
    term2: 88000,
    term3: 92000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp6',
    category: 'Transportation',
    term1: 75000,
    term2: 75000,
    term3: 75000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp7',
    category: 'Maintenance',
    term1: 120000,
    term2: 115000,
    term3: 118000,
    schoolId: 'mara-high',
  },
  {
    id: 'exp8',
    category: 'Kitchen Supplies',
    term1: 110000,
    term2: 105000,
    term3: 108000,
    schoolId: 'mara-high',
  },
];

// Files
export const FILES: File[] = [
  {
    id: 'f1',
    name: 'Term 1 Results - Form 4A',
    type: 'PDF',
    uploadedBy: 'Mr. Kamau',
    uploadedDate: '2024-03-15',
    classroomId: 'c1',
    schoolId: 'mara-high',
  },
  {
    id: 'f2',
    name: 'School Calendar 2024',
    type: 'PDF',
    uploadedBy: 'Admin',
    uploadedDate: '2024-01-10',
    schoolId: 'mara-high',
  },
  {
    id: 'f3',
    name: 'Student Handbook',
    type: 'PDF',
    uploadedBy: 'Admin',
    uploadedDate: '2024-01-05',
    schoolId: 'mara-high',
  },
  {
    id: 'f4',
    name: 'Class 6A Attendance Report',
    type: 'PDF',
    uploadedBy: 'Mrs. Nyambura',
    uploadedDate: '2024-03-10',
    classroomId: 'c4',
    schoolId: 'mara-primary',
  },
];

// Student Documents (Document Vault)
export const STUDENT_DOCUMENTS: StudentDocument[] = [
  {
    id: 'doc1',
    studentId: 's1',
    schoolId: 'mara-high',
    documentType: 'Result',
    fileName: 'Abby_Johnson_Term1_Results_2024.pdf',
    uploadDate: '2024-03-20',
    uploadedBy: 'Mr. Kamau',
    confidential: false,
  },
  {
    id: 'doc2',
    studentId: 's1',
    schoolId: 'mara-high',
    documentType: 'Medical',
    fileName: 'Medical_Clearance_Abby_Johnson.pdf',
    uploadDate: '2024-01-15',
    uploadedBy: 'School Nurse',
    confidential: true,
  },
  {
    id: 'doc3',
    studentId: 's2',
    schoolId: 'mara-high',
    documentType: 'Receipt',
    fileName: 'Fee_Receipt_April_Smith_MM001.pdf',
    uploadDate: '2024-01-20',
    uploadedBy: 'Finance Officer',
    confidential: false,
  },
  {
    id: 'doc4',
    studentId: 's3',
    schoolId: 'mara-high',
    documentType: 'Letter',
    fileName: 'Sponsorship_Letter_Elizabeth_Brown.pdf',
    uploadDate: '2024-01-10',
    uploadedBy: 'Admin',
    confidential: true,
  },
];

// Global Fee Structures
export const FEE_STRUCTURES: FeeStructure[] = [
  {
    id: 'fs1',
    schoolId: 'mara-high',
    grade: 'Grade 8-9',
    boarderAmount: 120000,
    dayScholarAmount: 95000,
    sponsoredAmount: 0,
    effectiveDate: '2024-01-01',
    components: [
      { id: 'comp1', name: 'Tuition', amount: 70000, percentage: 58.3 },
      { id: 'comp2', name: 'Boarding', amount: 30000, percentage: 25 },
      { id: 'comp3', name: 'Facilities', amount: 15000, percentage: 12.5 },
      { id: 'comp4', name: 'Activity Fee', amount: 5000, percentage: 4.2 },
    ],
  },
  {
    id: 'fs2',
    schoolId: 'mara-high',
    grade: 'Grade 10-12',
    boarderAmount: 125000,
    dayScholarAmount: 100000,
    sponsoredAmount: 0,
    effectiveDate: '2024-01-01',
    components: [
      { id: 'comp5', name: 'Tuition', amount: 75000, percentage: 60 },
      { id: 'comp6', name: 'Boarding', amount: 32000, percentage: 25.6 },
      { id: 'comp7', name: 'Facilities', amount: 16000, percentage: 12.8 },
      { id: 'comp8', name: 'Exam Fees', amount: 2000, percentage: 1.6 },
    ],
  },
  {
    id: 'fs3',
    schoolId: 'mara-primary',
    grade: 'Class 1-4',
    boarderAmount: 55000,
    dayScholarAmount: 40000,
    sponsoredAmount: 0,
    effectiveDate: '2024-01-01',
    components: [
      { id: 'comp9', name: 'Tuition', amount: 30000, percentage: 54.5 },
      { id: 'comp10', name: 'Boarding', amount: 15000, percentage: 27.3 },
      { id: 'comp11', name: 'Facilities', amount: 8000, percentage: 14.5 },
      { id: 'comp12', name: 'Activity Fee', amount: 2000, percentage: 3.6 },
    ],
  },
];

// Student Discounts
export const STUDENT_DISCOUNTS: StudentDiscount[] = [
  {
    id: 'disc1',
    studentId: 's1',
    schoolId: 'mara-high',
    discountType: 'Sibling',
    percentage: 10,
    amount: 12500,
    startDate: '2024-01-01',
    expiryDate: '2024-12-31',
    reason: 'Two siblings in school',
    approvedBy: 'Principal',
  },
  {
    id: 'disc2',
    studentId: 's4',
    schoolId: 'mara-high',
    discountType: 'Scholarship',
    percentage: 25,
    amount: 30000,
    startDate: '2024-01-01',
    expiryDate: '2025-12-31',
    reason: 'Academic Excellence',
    approvedBy: 'Director',
  },
  {
    id: 'disc3',
    studentId: 's5',
    schoolId: 'mara-high',
    discountType: 'Hardship',
    percentage: 15,
    amount: 14250,
    startDate: '2024-02-01',
    expiryDate: '2024-12-31',
    reason: 'Financial hardship - single parent',
    approvedBy: 'Principal',
  },
];

// Annual Summaries
export const ANNUAL_SUMMARIES: AnnualSummary[] = [
  {
    id: 'as1',
    schoolId: 'mara-high',
    year: 2024,
    totalFeesPayable: 3480000,
    totalFeesCollected: 2385000,
    totalExpenses: 1950000,
    netProfit: 435000,
    collectionRate: 68.5,
    studentCount: 145,
  },
  {
    id: 'as2',
    schoolId: 'mara-high',
    year: 2025,
    totalFeesPayable: 3720000,
    totalFeesCollected: 2880000,
    totalExpenses: 2100000,
    netProfit: 780000,
    collectionRate: 77.4,
    studentCount: 152,
  },
  {
    id: 'as3',
    schoolId: 'mara-high',
    year: 2026,
    totalFeesPayable: 3960000,
    totalFeesCollected: 3168000,
    totalExpenses: 2200000,
    netProfit: 968000,
    collectionRate: 80.0,
    studentCount: 160,
  },
];

// Teachers
export const TEACHERS: Teacher[] = [
  {
    id: 't1',
    name: 'Mr. Kamau Samuel',
    email: 'kamau@mara.ac.ke',
    phone: '0722111111',
    specialization: 'Mathematics',
    qualification: 'BSc Mathematics, PGDE',
    status: 'Active',
    hireDate: '2020-01-15',
    schoolId: 'mara-high',
  },
  {
    id: 't2',
    name: 'Mrs. Nyambura Ochieng',
    email: 'nyambura@mara.ac.ke',
    phone: '0722222222',
    specialization: 'English Literature',
    qualification: 'BA English, PGDE',
    status: 'Active',
    hireDate: '2019-08-20',
    schoolId: 'mara-high',
  },
  {
    id: 't3',
    name: 'Mr. David Kipchoge',
    email: 'kipchoge@mara.ac.ke',
    phone: '0722333333',
    specialization: 'Biology',
    qualification: 'BSc Biology, PGDE',
    status: 'Active',
    hireDate: '2021-02-10',
    schoolId: 'mara-high',
  },
  {
    id: 't4',
    name: 'Miss Angela Mwangi',
    email: 'angela@mara.ac.ke',
    phone: '0722444444',
    specialization: 'Physics',
    qualification: 'BSc Physics, PGDE',
    status: 'Active',
    hireDate: '2021-09-05',
    schoolId: 'mara-high',
  },
  {
    id: 't5',
    name: 'Mr. Joseph Koech',
    email: 'koech@mara.ac.ke',
    phone: '0722555555',
    specialization: 'Chemistry',
    qualification: 'BSc Chemistry, PGDE',
    status: 'Active',
    hireDate: '2020-06-15',
    schoolId: 'mara-high',
  },
  {
    id: 't6',
    name: 'Mrs. Lucy Kariuki',
    email: 'lucy@mara.ac.ke',
    phone: '0722666666',
    specialization: 'History & Government',
    qualification: 'BA History, PGDE',
    status: 'Active',
    hireDate: '2019-01-20',
    schoolId: 'mara-primary',
  },
];
