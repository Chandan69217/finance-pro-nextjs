// Mock data store with localStorage persistence

export type UserRole = 'admin' | 'user'

export interface User {
  id: string
  email: string
  password: string
  name: string
  phone: string
  role: UserRole
  avatar?: string
  referralCode: string
  referredBy?: string
  createdAt: string
  bankDetails?:BankDetails
  walletBalance?:number
  kycStatus: 'pending' | 'submitted' | 'verified' | 'rejected'
  kycDocuments?: {
    idType: string
    idNumber: string
    frontImage?: string
    backImage?: string
    selfie?: string
    submittedAt: string
  }
}

export interface BankDetails {
  id: string
  userId: string
  bankName: string
  accountNumber: string
  accountHolder: string
  ifscCode: string
  isVerified: boolean
  createdAt: string
}

export interface Package {
  id: string
  name: string
  description: string
  minInvestment: number
  maxInvestment: number
  dailyReturn: number
  duration: number
  totalReturn: number
  status: 'active' | 'inactive'
  createdAt: string
}

export interface Investment {
  id: string
  userId: string
  packageId: string
  amount: number
  startDate: string
  endDate: string
  status: 'active' | 'completed' | 'cancelled'
  totalEarned: number
  dailyReturn: number
}

export interface Transaction {
  id: string
  userId: string
  type: 'deposit' | 'withdrawal' | 'investment' | 'earning' | 'referral'
  amount: number
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  description: string
  createdAt: string
  reference?: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read: boolean
  createdAt: string
}

export interface Wallet {
  userId: string
  balance: number
  totalDeposits: number
  totalWithdrawals: number
  totalEarnings: number
  totalInvestments: number
}

export interface Meeting {
  id: string
  title: string
  description: string
  scheduledAt: string
  duration: number
  type: 'all' | 'individual'
  targetUserId?: string
  meetingLink?: string
  status: 'scheduled' | 'completed' | 'cancelled'
  createdBy: string
  createdAt: string
}

export interface Settings {
  siteName: string
  supportEmail: string
  supportPhone: string
  minDeposit: number
  maxDeposit: number
  minWithdrawal: number
  maxWithdrawal: number
  referralBonus: number
  withdrawalFee: number
  maintenanceMode: boolean
}

export const generateId = () => Math.random().toString(36).substring(2, 15)

export const generateReferralCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

const defaultPackages: Package[] = [
  {
    id: '1',
    name: 'Starter Plan',
    description: 'Perfect for beginners looking to start their investment journey',
    minInvestment: 100,
    maxInvestment: 1000,
    dailyReturn: 0.5,
    duration: 30,
    totalReturn: 15,
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Growth Plan',
    description: 'Ideal for investors seeking higher returns with moderate risk',
    minInvestment: 1000,
    maxInvestment: 10000,
    dailyReturn: 0.8,
    duration: 60,
    totalReturn: 48,
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Premium Plan',
    description: 'For experienced investors maximizing their portfolio growth',
    minInvestment: 10000,
    maxInvestment: 100000,
    dailyReturn: 1.2,
    duration: 90,
    totalReturn: 108,
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Elite Plan',
    description: 'Exclusive high-yield plan for VIP investors',
    minInvestment: 50000,
    maxInvestment: 500000,
    dailyReturn: 1.5,
    duration: 120,
    totalReturn: 180,
    status: 'active',
    createdAt: new Date().toISOString(),
  },
]

const defaultAdmin: User = {
  id: 'admin-1',
  email: 'admin@financeapp.com',
  password: 'admin123',
  name: 'System Admin',
  phone: '+1234567890',
  role: 'admin',
  referralCode: 'ADMIN001',
  createdAt: new Date().toISOString(),
  kycStatus: 'verified',
}

const defaultSettings: Settings = {
  siteName: 'FinancePro',
  supportEmail: 'support@financepro.com',
  supportPhone: '+1-800-123-4567',
  minDeposit: 50,
  maxDeposit: 100000,
  minWithdrawal: 10,
  maxWithdrawal: 50000,
  referralBonus: 5,
  withdrawalFee: 2,
  maintenanceMode: false,
}

const getFromStorage = <T>(key: string, defaultValue: T): T => {

  if (typeof window === 'undefined') return defaultValue
  const stored = localStorage.getItem(key)
  if (!stored) return defaultValue
  try {
  
    return JSON.parse(stored) as T
  } catch {
  
    return defaultValue
  }
}

const setToStorage = <T>(key: string, value: T): void => {

  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

export const initializeStorage = () => {

  const users = getFromStorage<User[]>('users', [])
  if (users.length === 0) {
    setToStorage('users', [defaultAdmin])
  }

const packages = getFromStorage<Package[]>('packages', [])
if (packages.length === 0) {
  setToStorage('packages', defaultPackages)
}

const settings = getFromStorage<Settings | null>('settings', null)
if (!settings) {
  setToStorage('settings', defaultSettings)
}
}

// User operations
export const getUsers = (): User[] => getFromStorage<User[]>('users', [defaultAdmin])

export const getUserById = (id: string): User | undefined => {

  const users = getUsers()
  return users.find(u => u.id === id)
}

export const getUserByEmail = (email: string): User | undefined => {

  const users = getUsers()
  return users.find(u => u.email.toLowerCase() === email.toLowerCase())
}

export const createUser = (userData: Omit<User, 'id' | 'referralCode' | 'createdAt' | 'kycStatus'>): User => {

  const users = getUsers()
  const newUser: User = {
    ...userData, 
    id: generateId(),
    referralCode: generateReferralCode(),
    createdAt: new Date().toISOString(),
    kycStatus: 'pending',
  }
  users.push(newUser)
  setToStorage('users', users)

const wallets = getFromStorage<Wallet[]>('wallets', [])
wallets.push({

  userId: newUser.id,
  balance: 0,
  totalDeposits: 0,
  totalWithdrawals: 0,
  totalEarnings: 0,
  totalInvestments: 0,
})
setToStorage('wallets', wallets)

return newUser
}

export const updateUser = (id: string, updates: Partial<User>): User | undefined => {

  const users = getUsers()
  const index = users.findIndex(u => u.id === id)
  if (index === -1) return undefined
  users[index] = { ...users[index], ...updates }
  setToStorage('users', users)
  return users[index]
}

// Package operations
export const getPackages = (): Package[] => getFromStorage<Package[]>('packages', defaultPackages)

export const getPackageById = (id: string): Package | undefined => {

  const packages = getPackages()
  return packages.find(p => p.id === id)
}

export const createPackage = (packageData: Omit<Package, 'id' | 'createdAt'>): Package => {

  const packages = getPackages()
  const newPackage: Package = {
    ...packageData, 
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  packages.push(newPackage)
  setToStorage('packages', packages)
  return newPackage
}

export const updatePackage = (id: string, updates: Partial<Package>): Package | undefined => {

  const packages = getPackages()
  const index = packages.findIndex(p => p.id === id)
  if (index === -1) return undefined
  packages[index] = { ...packages[index], ...updates }
  setToStorage('packages', packages)
  return packages[index]
}

export const deletePackage = (id: string): boolean => {

  const packages = getPackages()
  const filtered = packages.filter(p => p.id !== id)
  if (filtered.length === packages.length) return false
  setToStorage('packages', filtered)
  return true
}

// Bank details operations
export const getBankDetails = (userId: string): BankDetails | undefined => {

  const banks = getFromStorage<BankDetails[]>('bankDetails', [])
  return banks.find(b => b.userId === userId)
}

export const getAllBankDetails = (): BankDetails[] => {

  return getFromStorage<BankDetails[]>('bankDetails', [])
}

export const saveBankDetails = (details: Omit<BankDetails, 'id' | 'createdAt' | 'isVerified'>): BankDetails => {

  const banks = getFromStorage<BankDetails[]>('bankDetails', [])
  const existing = banks.findIndex(b => b.userId === details.userId)

  const bankDetail: BankDetails = {
    ...details, 
    id: existing >= 0 ? banks[existing].id : generateId(),
    createdAt: existing >= 0 ? banks[existing].createdAt : new Date().toISOString(),
    isVerified: existing >= 0 ? banks[existing].isVerified : false,
  }

  if (existing >= 0) {
    banks[existing] = bankDetail
  } else {
    banks.push(bankDetail)
  }

  setToStorage('bankDetails', banks)
  return bankDetail
}

export const verifyBankDetails = (userId: string, verified: boolean): boolean => {
  const banks = getFromStorage<BankDetails[]>('bankDetails', [])
  const index = banks.findIndex(b => b.userId === userId)
  if (index === -1) return false
  banks[index].isVerified = verified
  setToStorage('bankDetails', banks)
  return true
}

// Wallet operations
export const getWallet = (userId: string): Wallet => {
  const wallets = getFromStorage<Wallet[]>('wallets', [])
  const wallet = wallets.find(w => w.userId === userId)
  return wallet || {
    userId,
    balance: 0,
    totalDeposits: 0,
    totalWithdrawals: 0,
    totalEarnings: 0,
    totalInvestments: 0,
  }
}

export const updateWallet = (userId: string, updates: Partial<Wallet>): Wallet => {
  const wallets = getFromStorage<Wallet[]>('wallets', [])
  const index = wallets.findIndex(w => w.userId === userId)

  if (index >= 0) {
    wallets[index] = { ...wallets[index], ...updates }
  } else {
    wallets.push({
      userId,
      balance: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalEarnings: 0,
      totalInvestments: 0,
      ...updates
    })
  }

  setToStorage('wallets', wallets)
  return wallets[index >= 0 ? index : wallets.length - 1]
}

// Transaction operations
export const getTransactions = (userId?: string): Transaction[] => {
  const transactions = getFromStorage<Transaction[]>('transactions', [])
  if (userId) {
    return transactions.filter(t => t.userId === userId).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }
  return transactions.sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export const createTransaction = (data: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
  const transactions = getFromStorage<Transaction[]>('transactions', [])
  const transaction: Transaction = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  transactions.push(transaction)
  setToStorage('transactions', transactions)
  return transaction
}

export const updateTransaction = (id: string, updates: Partial<Transaction>): Transaction | undefined => {
  const transactions = getFromStorage<Transaction[]>('transactions', [])
  const index = transactions.findIndex(t => t.id === id)
  if (index === -1) return undefined
  transactions[index] = { ...transactions[index], ...updates }
  setToStorage('transactions', transactions)
  return transactions[index]
}

// Investment operations
export const getInvestments = (userId?: string): Investment[] => {
  const investments = getFromStorage<Investment[]>('investments', [])
  if (userId) {
    return investments.filter(i => i.userId === userId)
  }
  return investments
}

export const createInvestment = (data: Omit<Investment, 'id'>): Investment => {
  const investments = getFromStorage<Investment[]>('investments', [])
  const investment: Investment = {
    ...data,
    id: generateId(),
  }
  investments.push(investment)
  setToStorage('investments', investments)
  return investment
}

export const updateInvestment = (id: string, updates: Partial<Investment>): Investment | undefined => {
  const investments = getFromStorage<Investment[]>('investments', [])
  const index = investments.findIndex(i => i.id === id)
  if (index === -1) return undefined
  investments[index] = { ...investments[index], ...updates }
  setToStorage('investments', investments)
  return investments[index]
}

// Notification operations
export const getNotifications = (userId: string): Notification[] => {
  const notifications = getFromStorage<Notification[]>('notifications', [])
  return notifications
    .filter(n => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const getAllNotifications = (): Notification[] => {
  return getFromStorage<Notification[]>('notifications', [])
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

export const createNotification = (data: Omit<Notification, 'id' | 'createdAt' | 'read'>): Notification => {
  const notifications = getFromStorage<Notification[]>('notifications', [])
  const notification: Notification = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
    read: false,
  }
  notifications.push(notification)
  setToStorage('notifications', notifications)
  return notification
}

export const markNotificationRead = (id: string): boolean => {
  const notifications = getFromStorage<Notification[]>('notifications', [])
  const index = notifications.findIndex(n => n.id === id)
  if (index === -1) return false
  notifications[index].read = true
  setToStorage('notifications', notifications)
  return true
}

export const markAllNotificationsRead = (userId: string): void => {
  const notifications = getFromStorage<Notification[]>('notifications', [])
  notifications.forEach(n => {
    if (n.userId === userId) n.read = true
  })
  setToStorage('notifications', notifications)
}

// Meeting operations
export const getMeetings = (userId?: string): Meeting[] => {
  const meetings = getFromStorage<Meeting[]>('meetings', [])
  if (userId) {
    return meetings.filter(m => m.type === 'all' || m.targetUserId === userId)
      .sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime())
  }
  return meetings.sort((a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime())
}

export const createMeeting = (data: Omit<Meeting, 'id' | 'createdAt'>): Meeting => {
  const meetings = getFromStorage<Meeting[]>('meetings', [])
  const meeting: Meeting = {
    ...data,
    id: generateId(),
    createdAt: new Date().toISOString(),
  }
  meetings.push(meeting)
  setToStorage('meetings', meetings)
  return meeting
}

export const updateMeeting = (id: string, updates: Partial<Meeting>): Meeting | undefined => {
  const meetings = getFromStorage<Meeting[]>('meetings', [])
  const index = meetings.findIndex(m => m.id === id)
  if (index === -1) return undefined
  meetings[index] = { ...meetings[index], ...updates }
  setToStorage('meetings', meetings)
  return meetings[index]
}

export const deleteMeeting = (id: string): boolean => {
  const meetings = getFromStorage<Meeting[]>('meetings', [])
  const filtered = meetings.filter(m => m.id !== id)
  if (filtered.length === meetings.length) return false
  setToStorage('meetings', filtered)
  return true
}

// Settings operations
export const getSettings = (): Settings => {
  return getFromStorage<Settings>('settings', defaultSettings)
}

export const updateSettings = (updates: Partial<Settings>): Settings => {
  const settings = getSettings()
  const updated = { ...settings, ...updates }
  setToStorage('settings', updated)
  return updated
}

// Referral operations
export const getReferrals = (userId: string): User[] => {
  const users = getUsers()
  const user = users.find(u => u.id === userId)
  if (!user) return []
  return users.filter(u => u.referredBy === user.referralCode)
}

export const getUserByReferralCode = (code: string): User | undefined => {
  const users = getUsers()
  return users.find(u => u.referralCode.toUpperCase() === code.toUpperCase())
}

// Get full store object
export interface Store {
  users: User[]
  packages: Package[]
  transactions: Transaction[]
  investments: Investment[]
  notifications: Notification[]
  wallets: Wallet[]
  bankDetails: BankDetails[]
  meetings: Meeting[]
  settings: Settings
}

export const getStore = (): Store => {
  return {
    users: getFromStorage<User[]>('users', [defaultAdmin]),
    packages: getFromStorage<Package[]>('packages', defaultPackages),
    transactions: getFromStorage<Transaction[]>('transactions', []),
    investments: getFromStorage<Investment[]>('investments', []),
    notifications: getFromStorage<Notification[]>('notifications', []),
    wallets: getFromStorage<Wallet[]>('wallets', []),
    bankDetails: getFromStorage<BankDetails[]>('bankDetails', []),
    meetings: getFromStorage<Meeting[]>('meetings', []),
    settings: getFromStorage<Settings>('settings', defaultSettings),
  }
}

// Stats for admin
export const getAdminStats = () => {
  const users = getUsers().filter(u => u.role === 'user')
  const transactions = getTransactions()
  const investments = getInvestments()
  const wallets = getFromStorage<Wallet[]>('wallets', [])

  const totalDeposits = transactions
    .filter(t => t.type === 'deposit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalWithdrawals = transactions
    .filter(t => t.type === 'withdrawal' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalInvestments = investments.reduce((sum, i) => sum + i.amount, 0)

  const pendingWithdrawals = transactions.filter(
    t => t.type === 'withdrawal' && t.status === 'pending'
  )

  const pendingKYC = users.filter(u => u.kycStatus === 'submitted').length

  return {
    totalUsers: users.length,
    totalDeposits,
    totalWithdrawals,
    totalInvestments,
    activeInvestments: investments.filter(i => i.status === 'active').length,
    pendingWithdrawals: pendingWithdrawals.length,
    pendingWithdrawalAmount: pendingWithdrawals.reduce((sum, t) => sum + t.amount, 0),
    pendingKYC,
    totalBalance: wallets.reduce((sum, w) => sum + w.balance, 0),
  }
}
