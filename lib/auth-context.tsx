'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User, getUserByEmail, createUser, updateUser, initializeStorage } from './store'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (data: {
    email: string
    password: string
    name: string
    phone: string
    referralCode?: string
  }) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateProfile: (updates: Partial<User>) => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    initializeStorage()
    
    // Check for existing session
    const storedUserId = localStorage.getItem('currentUserId')
    if (storedUserId) {
      const users = JSON.parse(localStorage.getItem('users') || '[]')
      const currentUser = users.find((u: User) => u.id === storedUserId)
      if (currentUser) {
        setUser(currentUser)
      }
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    const foundUser = getUserByEmail(email)
    
    if (!foundUser) {
      return { success: false, error: 'User not found' }
    }
    
    if (foundUser.password !== password) {
      return { success: false, error: 'Invalid password' }
    }
    
    setUser(foundUser)
    localStorage.setItem('currentUserId', foundUser.id)
    
    return { success: true }
  }

  const register = async (data: {
    email: string
    password: string
    name: string
    phone: string
    referralCode?: string
  }) => {
    const existingUser = getUserByEmail(data.email)
    
    if (existingUser) {
      return { success: false, error: 'Email already registered' }
    }
    
    // Validate referral code if provided
    let referredBy: string | undefined
    if (data.referralCode) {
      const referrer = JSON.parse(localStorage.getItem('users') || '[]')
        .find((u: User) => u.referralCode.toUpperCase() === data.referralCode?.toUpperCase())
      
      if (!referrer) {
        return { success: false, error: 'Invalid referral code' }
      }
      referredBy = data.referralCode.toUpperCase()
    }
    
    const newUser = createUser({
      email: data.email,
      password: data.password,
      name: data.name,
      phone: data.phone,
      role: 'user',
      referredBy,
    })
    
    setUser(newUser)
    localStorage.setItem('currentUserId', newUser.id)
    
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('currentUserId')
  }

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) return false
    
    const updatedUser = updateUser(user.id, updates)
    if (updatedUser) {
      setUser(updatedUser)
      return true
    }
    return false
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
