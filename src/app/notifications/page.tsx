'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

type Notification = {
  id: string
  property_id: string
  event_type: string
  message: string
  created_at: string
  read_at: string | null
  property_address: string
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [markingAll, setMarkingAll] = useState(false)
  const router = useRouter()

  useEffect(() => { loadNotifications() }, [])

  async function loadNotifications() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: propertyData } = await supabase
      .from('properties').select('id').eq('investor_id', user.id)

    const propertyIds = (propertyData || []).map(p => p.id)
    if (propertyIds.length === 0) { setLoading(false); return }

    const { data } = await supabase
      .from('property_notifications')
      .select('id, property_id, event_type, message, created_at, read_at, properties(address)')
      .eq('for_role', 'investor')
      .in('property_id', propertyIds)
      .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })

    setNotifications((data || []).map((n: any) => ({
      id: n.id,
      property_id: n.property_id,
      event_type: n.event_type,
      message: n.message,
      created_at: n.created_at,
      read_at: n.read_at,
      property_address: n.properties?.address || 'Unknown property',
    })))
    setLoading(false)
  }

  async function toggleRead(n: Notification) {
    const val = n.read_at ? null : new Date().toISOString()
    await supabase.from('property_notifications').update({ read_at: val }).eq('id', n.id)
    setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read_at: val } : x))
  }

  async function markAllRead() {
    setMarkingAll(true)
    const unreadIds = notifications.filter(n => !n.read_at).map(n => n.id)
    if (unreadIds.length > 0) {
      const now = new Date().toISOString()
      await supabase.from('property_notifications').update({ read_at: now }).in('id', unreadIds)
      setNotifications(prev => prev.map(n => ({ ...n, read_at: n.read_at || now })))
    }
    setMarkingAll(false)
  }

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  const unreadCount = notifications.filter(n => !n.read_at).length

  const grouped = notifications.reduce((acc, n) => {
    if (!acc[n.property_id]) acc[n.property_id] = { address: n.property_address, items: [] }
    acc[n.property_id].items.push(n)
    return acc
  }, {} as Record<string, { address: string; items: Notification[] }>)

  if (loading) return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Loading...</p>
    </main>
  )

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <img src={LOGO} alt="Utrust" className="h-7" />
          <nav className="hidden md:flex items-center gap-1">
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
            {/* Alerts — active but no dropdown, already in notification center */}
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium relative cursor-default"
              style={{ color: '#0335ff', backgroundColor: '#EEF2FF' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
              Alerts
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-white text-xs font-bold flex items-center justify-center px-1"
                  style={{ backgroundColor: '#EF4444', fontSize: '10px' }}>
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </div>
            <Link href="/profile"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{ color: '#6B7280' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Profile
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button onClick={markAllRead} disabled={markingAll}
                className="text-xs font-medium text-gray-400 hover:text-blue-500 disabled:opacity-50">
                {markingAll ? 'Marking...' : 'Mark all as read'}
              </button>
            )}
            <button onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
              className="text-gray-400 text-sm hover:text-gray-600">
              Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 pt-6 flex flex-col gap-6">
        {notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
            <p className="text-gray-400 text-sm">You're all caught up</p>
            <p className="text-gray-300 text-xs mt-1">No notifications in the last 30 days</p>
          </div>
        ) : (
          Object.entries(grouped).map(([propertyId, group]) => (
            <div key={propertyId} className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-50 flex items-center justify-between"
                style={{ backgroundColor: '#F8FAFF' }}>
                <Link href={`/property/${propertyId}`}
                  className="text-sm font-semibold hover:underline"
                  style={{ color: '#0335ff' }}>
                  {group.address}
                </Link>
                <span className="text-xs text-gray-400">{group.items.length} notification{group.items.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="divide-y divide-gray-50">
                {group.items.map(n => (
                  <div key={n.id}
                    className="px-5 py-3 flex items-start justify-between gap-3 cursor-pointer hover:bg-gray-50 transition-colors"
                    style={{ backgroundColor: n.read_at ? 'white' : '#F8FAFF' }}
                    onClick={() => router.push(`/property/${propertyId}`)}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-700 leading-snug">{n.message}</p>
                      <p className="text-xs text-gray-300 mt-0.5">{timeAgo(n.created_at)}</p>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); toggleRead(n) }}
                      className="flex-shrink-0 text-xs px-2 py-1 rounded-lg border transition-colors mt-0.5"
                      style={n.read_at
                        ? { borderColor: '#E5E7EB', color: '#9CA3AF' }
                        : { borderColor: '#BFDBFE', color: '#3B82F6', backgroundColor: '#EFF6FF' }}>
                      {n.read_at ? 'Mark unread' : 'Mark read'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
            {/* Mobile bottom nav */}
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
        <Link href="/notifications" className="flex flex-col items-center gap-1 px-3 py-1"
          style={{ color: '#0335ff' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <span className="text-xs">Alerts</span>
        </Link>
        <Link href="/profile" className="flex flex-col items-center gap-1 px-3 py-1 text-gray-300">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
          <span className="text-xs">Profile</span>
        </Link>
      </div>

    </main>
  )
}