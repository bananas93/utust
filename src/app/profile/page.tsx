'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('')
  const [kycStatus, setKycStatus] = useState('')

  // Email change
  const [newEmail, setNewEmail] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailSuccess, setEmailSuccess] = useState('')
  const [emailError, setEmailError] = useState('')

  // Password change
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const router = useRouter()

  useEffect(() => { loadProfile() }, [])

  async function loadProfile() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, role, kyc_profile_status')
      .eq('id', user.id)
      .single()

    setFullName(profile?.full_name || '')
    setEmail(user.email || '')
    setRole(profile?.role || '')
    setKycStatus(profile?.kyc_profile_status || 'pending')
    setLoading(false)
  }

  async function handleEmailChange() {
    if (!newEmail.trim()) { setEmailError('Please enter a new email'); return }
    if (newEmail === email) { setEmailError('This is already your email'); return }
    setEmailLoading(true)
    setEmailError('')
    setEmailSuccess('')

    const { error } = await supabase.auth.updateUser({ email: newEmail })

    if (error) {
      setEmailError(error.message)
    } else {
      setEmailSuccess('Confirmation sent to your new email address. Please verify it.')
      setNewEmail('')
    }
    setEmailLoading(false)
  }

  async function handlePasswordChange() {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill all fields')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }
    setPasswordLoading(true)
    setPasswordError('')
    setPasswordSuccess('')

    // Re-authenticate first
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword,
    })

    if (signInError) {
      setPasswordError('Current password is incorrect')
      setPasswordLoading(false)
      return
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword })

    if (error) {
      setPasswordError(error.message)
    } else {
      setPasswordSuccess('Password updated successfully')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    }
    setPasswordLoading(false)
  }

  function getBackHref() {
    if (role === 'firm_admin' || role === 'platform_admin') return '/admin'
    if (role === 'lawyer') return '/lawyer'
    return '/dashboard'
  }

  if (loading) return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Loading...</p>
    </main>
  )

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-16">

      {/* Header */}
<div className="bg-white border-b border-gray-100 sticky top-0 z-10">
  <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
    <img src={LOGO} alt="Utrust" className="h-7" />
    {role === 'investor' ? (
      <nav className="hidden md:flex items-center gap-1 relative">
        <Link href="/dashboard"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ color: '#6B7280' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
          </svg>
          Portfolio
        </Link>
        <Link href="/advisory"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          style={{ color: '#6B7280' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
          Advisory
        </Link>
        <Link href="/notifications"
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors relative"
          style={{ color: '#6B7280' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          Alerts
        </Link>
        {/* Profile — active, no dropdown needed */}
        <div
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium cursor-default"
          style={{ color: '#0335ff', backgroundColor: '#EEF2FF' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          Profile
        </div>
      </nav>
    ) : (
      // Lawyer/admin — simple back link matching lawyer header style
      <div className="flex items-center gap-3">
        <Link href={getBackHref()} className="text-sm text-gray-400 hover:text-gray-600">
          {role === 'lawyer' || role === 'firm_admin' ? 'Operations' : '← Back'}
        </Link>
      </div>
    )}
    <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
      className="text-gray-400 text-sm hover:text-gray-600">
      Sign out
    </button>
  </div>
</div>

      <div className="max-w-lg mx-auto px-6 pt-8 flex flex-col gap-6">

        {/* Identity — read only */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-gray-700 font-semibold mb-4">Your Account</h2>
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-400">Name</span>
              <span className="text-sm font-medium text-gray-800">{fullName}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-400">Email</span>
              <span className="text-sm font-medium text-gray-800">{email}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-400">Role</span>
              <span className="text-sm font-medium text-gray-800 capitalize">{role.replace('_', ' ')}</span>
            </div>
            {role === 'investor' && (
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-400">KYC Status</span>
                <span className="text-xs font-medium px-2 py-1 rounded-full"
                  style={{
                    backgroundColor: kycStatus === 'approved' ? '#D1FAE5' :
                      kycStatus === 'rejected' ? '#FEE2E2' :
                      kycStatus === 'submitted' ? '#EEF2FF' : '#FEF3C7',
                    color: kycStatus === 'approved' ? '#065F46' :
                      kycStatus === 'rejected' ? '#991B1B' :
                      kycStatus === 'submitted' ? '#0335ff' : '#92400E',
                  }}>
                  {kycStatus.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Change Email */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-gray-700 font-semibold mb-1">Change Email</h2>
          <p className="text-xs text-gray-400 mb-4">
            A confirmation link will be sent to your new address.
          </p>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">New Email</label>
              <input
                type="email"
                value={newEmail}
                onChange={e => { setNewEmail(e.target.value); setEmailError(''); setEmailSuccess('') }}
                placeholder={email}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white"
              />
            </div>
            {emailError && <p className="text-red-500 text-xs">{emailError}</p>}
            {emailSuccess && <p className="text-green-600 text-xs">{emailSuccess}</p>}
            <button
              onClick={handleEmailChange}
              disabled={emailLoading || !newEmail}
              style={{ backgroundColor: '#0335ff' }}
              className="text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">
              {emailLoading ? 'Sending...' : 'Update Email'}
            </button>
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="text-gray-700 font-semibold mb-1">Change Password</h2>
          <p className="text-xs text-gray-400 mb-4">
            Minimum 8 characters.
          </p>
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Current Password</label>
              <input
                type="password"
                value={currentPassword}
                onChange={e => { setCurrentPassword(e.target.value); setPasswordError(''); setPasswordSuccess('') }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">New Password</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => { setNewPassword(e.target.value); setPasswordError(''); setPasswordSuccess('') }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Confirm New Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={e => { setConfirmPassword(e.target.value); setPasswordError(''); setPasswordSuccess('') }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-300 bg-white"
              />
            </div>
            {passwordError && <p className="text-red-500 text-xs">{passwordError}</p>}
            {passwordSuccess && <p className="text-green-600 text-xs">{passwordSuccess}</p>}
            <button
              onClick={handlePasswordChange}
              disabled={passwordLoading || !currentPassword || !newPassword || !confirmPassword}
              style={{ backgroundColor: '#0335ff' }}
              className="text-white text-sm font-medium py-2.5 rounded-lg disabled:opacity-50">
              {passwordLoading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>

        {/* KYC locked fields notice — investors only */}
        {role === 'investor' && (
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5">
            <p className="text-amber-700 text-sm font-medium mb-1">
              Personal information is locked
            </p>
            <p className="text-amber-600 text-xs">
              Name, date of birth, nationality and identity document can only be updated
              through a new KYC submission. Contact your legal team if you need to make changes.
            </p>
          </div>
        )}

      </div>

            {role === 'investor' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-2 flex justify-around z-10">
          <Link href="/dashboard" className="flex flex-col items-center gap-1 px-3 py-1 text-gray-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
            <span className="text-xs">Portfolio</span>
          </Link>
          <Link href="/advisory" className="flex flex-col items-center gap-1 px-3 py-1 text-gray-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
            <span className="text-xs">Advisory</span>
          </Link>
          <Link href="/notifications" className="flex flex-col items-center gap-1 px-3 py-1 text-gray-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <span className="text-xs">Alerts</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-1 px-3 py-1"
            style={{ color: '#0335ff' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <span className="text-xs">Profile</span>
          </Link>
        </div>
      )}

    </main>
  )
}