'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

type Property = {
  id: string
  address: string
  operation_type: string
  status: string
  purchase_price: number | null
  sale_price: number | null
  cover_image_url: string | null
}

type Profile = {
  full_name: string
  email: string
  kyc_profile_status: string
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Portfolio', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
    </svg>
  )},
{ href: '/advisory', label: 'Advisory', icon: (    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
  )},
  { href: '/notifications', label: 'Alerts', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  )},
  { href: '/profile', label: 'Profile', icon: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  )},
]

function RssFeed() {
  const [articles, setArticles] = useState<{
    title: string
    link: string
    description: string
    image: string
    pubDate: string
  }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
  async function loadRSS() {
  try {
    const res = await fetch('/api/rss')
    const text = await res.text()
    const parser = new DOMParser()
    const xml = parser.parseFromString(text, 'text/xml')
    const items = [...xml.querySelectorAll('item')]
      .filter(item => item.querySelector('title')?.textContent?.trim())
      .sort((a, b) =>
        new Date(b.querySelector('pubDate')?.textContent || 0).getTime() -
        new Date(a.querySelector('pubDate')?.textContent || 0).getTime()
      )
      .slice(0, 6)
      .map(item => ({
        title: item.querySelector('title')?.textContent || '',
        link: item.querySelector('link')?.textContent || '',
        description: (item.querySelector('description')?.textContent || '')
          .replace(/<[^>]+>/g, '')
          .substring(0, 120),
        image: item.querySelector('enclosure')?.getAttribute('url') ||
               item.querySelector('thumbnail')?.textContent || '',
        pubDate: item.querySelector('pubDate')?.textContent || '',
      }))
    setArticles(items)
  } catch (err) {
    console.error('RSS load error:', err)
  }
  setLoading(false)
}
  loadRSS()
}, [])

  if (loading) return (
    <div className="flex gap-4 overflow-x-auto pb-2 mb-8">
      {[1, 2, 3].map(i => (
        <div key={i} className="flex-shrink-0 w-64 h-52 bg-white rounded-2xl border border-gray-200 animate-pulse" />
      ))}
    </div>
  )

  if (articles.length === 0) return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center mb-8">
      <p className="text-gray-300 text-sm">No articles available right now.</p>
    </div>
  )

  return (
    <div className="flex gap-4 overflow-x-auto pb-3 mb-8 snap-x snap-mandatory"
      style={{ scrollbarWidth: 'none' }}>
      {articles.map((article, i) => (
        <a key={i} href={article.link} target="_blank" rel="noopener noreferrer"
          className="flex-shrink-0 w-64 rounded-2xl border border-gray-200 overflow-hidden flex flex-col snap-start transition-transform hover:-translate-y-1"
          style={{ backgroundColor: '#fffdee' }}>
          {article.image ? (
            <img src={article.image} alt={article.title}
              className="w-full h-36 object-cover flex-shrink-0" />
          ) : (
            <div className="w-full h-36 flex-shrink-0" style={{ backgroundColor: '#EEF2FF' }} />
          )}
          <div className="p-4 flex flex-col gap-1 flex-1">
            <p className="text-sm font-semibold leading-snug line-clamp-2"
              style={{ color: '#0335ff' }}>
              {article.title}
            </p>
            <p className="text-xs text-gray-400 leading-relaxed line-clamp-3 mt-1">
              {article.description}
            </p>
          </div>
        </a>
      ))}
      {/* See more card */}
      <a href="https://www.utrust.es/blog" target="_blank" rel="noopener noreferrer"
        className="flex-shrink-0 w-36 rounded-2xl flex items-center justify-center snap-end font-semibold text-sm transition-colors"
        style={{ backgroundColor: '#0335ff', color: '#fffdee' }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#002fd1')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#0335ff')}>
        See more →
      </a>
    </div>
  )
}

function NotificationsDropdown({ notifications, unreadCount, onClose }: {
  notifications: {
    id: string
    property_id: string
    event_type: string
    message: string
    created_at: string
    read_at: string | null
    property_address: string
  }[]
  unreadCount: number
  onClose: () => void
}) {
  const router = useRouter()

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />
      {/* Dropdown */}
      <div className="fixed bottom-16 right-2 left-2 sm:absolute sm:bottom-auto sm:top-full sm:right-0 sm:left-auto sm:w-96 bg-white rounded-2xl border border-gray-200 shadow-xl z-50 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-800">Notifications</p>
          {unreadCount > 0 && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full" style={{ backgroundColor: '#EEF2FF', color: '#0335ff' }}>
              {unreadCount} unread
            </span>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-gray-400 text-sm">You're all caught up</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto">
            {notifications.map(n => (
              <div
                key={n.id}
                onClick={() => { router.push(`/property/${n.property_id}`); onClose() }}
                className="px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors"
                style={{ backgroundColor: n.read_at ? 'white' : '#F8FAFF' }}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-gray-500 truncate mb-0.5">{n.property_address}</p>
                    <p className="text-sm text-gray-700 leading-snug">{n.message}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <p className="text-xs text-gray-300">{timeAgo(n.created_at)}</p>
                    {!n.read_at && <span className="w-2 h-2 rounded-full bg-red-500" />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="px-4 py-3 border-t border-gray-100">
          <button
            onClick={() => { router.push('/notifications'); onClose() }}
            className="w-full text-xs font-medium text-center py-2 rounded-lg border border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-500">
            Go to Notification Center →
          </button>
        </div>
      </div>
    </>
  )
}

export default function InvestorDashboard() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [properties, setProperties] = useState<Property[]>([])
  const [unreadProperties, setUnreadProperties] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [rejectedTxKyc, setRejectedTxKyc] = useState<Set<string>>(new Set())
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid')
  const [notifications, setNotifications] = useState<{
  id: string
  property_id: string
  event_type: string
  message: string
  created_at: string
  read_at: string | null
  property_address: string
}[]>([])
const [showNotifications, setShowNotifications] = useState(false)
const [unreadCount, setUnreadCount] = useState(0)
  const router = useRouter()

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: profileData } = await supabase
      .from('profiles')
      .select('full_name, email, role, status, kyc_profile_status')
      .eq('id', user.id)
      .single()

    if (!profileData) { router.push('/'); return }
    if (profileData.status === 'pending') { router.push('/pending-approval'); return }
    if (profileData.role === 'firm_admin' || profileData.role === 'platform_admin') {
      router.push('/admin'); return
    }
    if (profileData.role === 'lawyer') {
      router.push('/lawyer'); return
    }

    if (profileData.role === 'investor' && profileData.kyc_profile_status === 'pending') {
      router.push('/kyc'); return
    }

    setProfile(profileData)

    const { data: propertyData } = await supabase
      .from('properties')
      .select('*')
      .eq('investor_id', user.id)
      .order('created_at', { ascending: false })

    setProperties(propertyData || [])
        const { data: txKycData } = await supabase
      .from('kyc_transaction')
      .select('property_id, status')
      .in('property_id', (propertyData || []).map(p => p.id))

    const { data: notifData } = await supabase
        .from('property_notifications')
        .select('property_id')
        .eq('for_role', 'investor')
        .is('read_at', null)
        .in('property_id', (propertyData || []).map(p => p.id)) 
        setUnreadProperties(new Set((notifData || []).map(n => n.property_id)))

    const { data: fullNotifData } = await supabase
  .from('property_notifications')
  .select('id, property_id, event_type, message, created_at, read_at, properties(address)')
  .eq('for_role', 'investor')
  .in('property_id', (propertyData || []).map(p => p.id)) 
  .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
  .order('created_at', { ascending: false })
  .limit(10)

const mapped = (fullNotifData || []).map((n: any) => ({
  id: n.id,
  property_id: n.property_id,
  event_type: n.event_type,
  message: n.message,
  created_at: n.created_at,
  read_at: n.read_at,
  property_address: n.properties?.address || 'Unknown property',
}))
setNotifications(mapped)
setUnreadCount(mapped.filter(n => !n.read_at).length)

    const rejectedMap = new Set(
      (txKycData || []).filter(k => k.status === 'rejected').map(k => k.property_id)
    )
    setRejectedTxKyc(rejectedMap)

    setLoading(false)
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
  }

  const firstName = profile?.full_name?.split(' ')[0]?.toUpperCase() || 'THERE'

const typeLabel = (type: string) => ({
    purchase: 'Purchase', operation: 'Management', sale: 'Sale'
  }[type] || type)

  const statusColor = (status: string) => ({
    'KYC': '#F59E0B', 'Due Diligence': '#3B82F6', 'PPC': '#8B5CF6',
    'Title Deeds': '#10B981', 'Post-Purchase': '#10B981',
    'Operation': '#6B7280', 'Sale': '#EF4444'
  }[status] || '#6B7280')

  if (loading) return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400 text-sm">Loading...</p>
    </main>
  )

  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-0">

      {/* Top navigation */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <img src={LOGO} alt="Utrust" className="h-7" />

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1 relative">
  {NAV_ITEMS.map(item => item.href === '/notifications' ? (
    <button key={item.href}
      onClick={() => setShowNotifications(v => !v)}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors relative"
      style={showNotifications ? { color: '#0335ff', backgroundColor: '#EEF2FF' } : { color: '#6B7280' }}>
      {item.icon}
      {item.label}
      {unreadCount > 0 && (
        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full text-white text-xs font-bold flex items-center justify-center px-1"
          style={{ backgroundColor: '#EF4444', fontSize: '10px' }}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  ) : (
    <Link key={item.href} href={item.href}
      className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      style={item.href === '/dashboard' ? { color: '#0335ff', backgroundColor: '#EEF2FF' } : { color: '#6B7280' }}>
      {item.icon}
      {item.label}
    </Link>
  ))}
  {showNotifications && (
    <NotificationsDropdown
      notifications={notifications}
      unreadCount={unreadCount}
      onClose={() => setShowNotifications(false)}
    />
  )}
</nav>

          <button onClick={handleSignOut} className="text-gray-400 text-sm hover:text-gray-600">
            Sign out
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">

        {/* Greeting */}
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Hello, {firstName}</h1>
        <p className="text-gray-400 text-sm mb-8">Here's an overview of your portfolio</p>

        {/* Portfolio header with view toggle */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-gray-700 font-semibold">
            Your transactions
            <span className="ml-2 text-gray-300 font-normal text-sm">({properties.length})</span>
          </h2>
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className="p-1.5 rounded transition-colors"
              style={viewMode === 'grid' ? { backgroundColor: '#0335ff', color: 'white' } : { color: '#9CA3AF' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
                <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
              </svg>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className="p-1.5 rounded transition-colors"
              style={viewMode === 'table' ? { backgroundColor: '#0335ff', color: 'white' } : { color: '#9CA3AF' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/>
                <line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* KYC banner */}
        {profile?.kyc_profile_status === 'pending' && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-amber-800 font-semibold text-sm">Complete your profile</p>
              <p className="text-amber-600 text-xs mt-0.5">
                We need a few details to comply with anti-money laundering regulations. Takes less than 5 minutes.
              </p>
            </div>
            <Link href="/kyc"
              className="flex-shrink-0 ml-4 text-white text-xs font-medium px-4 py-2 rounded-lg"
              style={{ backgroundColor: '#F59E0B' }}>
              Complete now →
            </Link>
          </div>
        )}
        {profile?.kyc_profile_status === 'submitted' && (
          <div className="mb-6 bg-blue-50 border border-blue-100 rounded-2xl p-5">
            <p className="text-blue-700 font-semibold text-sm">Profile under review</p>
            <p className="text-blue-500 text-xs mt-0.5">
              Your KYC information has been submitted and is being reviewed by our team.
            </p>
          </div>
        )}
        {profile?.kyc_profile_status === 'rejected' && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-red-700 font-semibold text-sm">KYC rejected</p>
              <p className="text-red-500 text-xs mt-0.5">
                Your profile verification was not approved. Please review and resubmit.
              </p>
            </div>
            <Link href="/kyc"
              className="flex-shrink-0 ml-4 text-white text-xs font-medium px-4 py-2 rounded-lg"
              style={{ backgroundColor: '#EF4444' }}>
              Resubmit →
            </Link>
          </div>
        )}

        {properties.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center mb-8">
            <p className="text-gray-400">No properties yet.</p>
            <p className="text-gray-300 text-sm mt-1">Your advisor will add your property shortly.</p>
          </div>
        ) : viewMode === 'grid' ? (

          /* Grid view */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {properties.map(prop => (
              <Link key={prop.id} href={`/property/${prop.id}`}>
                <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow h-full">
                  <div className="relative h-44 bg-gray-100">
                    {prop.cover_image_url ? (
                      <img src={prop.cover_image_url} alt={prop.address} className="w-full h-full object-cover"/>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#D1D5DB" strokeWidth="1.5">
                          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                          <polyline points="9 22 9 12 15 12 15 22"/>
                        </svg>
                      </div>
                    )}
                    <span style={{ backgroundColor: '#0335ff' }}
                      className="absolute top-3 right-3 text-white text-xs font-medium px-3 py-1 rounded-full">
                      {typeLabel(prop.operation_type)}
                    </span>
                  </div>
                  <div className="px-4 py-3">
                    <div className="flex items-center gap-2">
                        <p className="text-gray-800 font-semibold">{prop.address}</p>
                        {(rejectedTxKyc.has(prop.id) || unreadProperties.has(prop.id)) && (
                          <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                        )}
                      </div>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs font-medium" style={{ color: statusColor(prop.status) }}>
                        {prop.status}
                      </p>
                      {(prop.sale_price || prop.purchase_price) && (
                <p className="text-xs font-medium text-gray-600">
                  €{(prop.operation_type === 'sale' && prop.sale_price
                    ? prop.sale_price
                    : prop.purchase_price || 0).toLocaleString('de-DE')}
                </p>
              )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

        ) : (

        /* Table view */
        <div className="overflow-x-auto mb-8">
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden min-w-[600px]">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Property</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Type</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                  <th className="text-right px-6 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">Price</th>
                </tr>
              </thead>
              <tbody>
                {properties.map((prop, i) => (
                  <tr key={prop.id}
                    onClick={() => router.push(`/property/${prop.id}`)}
                    className="border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors last:border-0">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-800">{prop.address}</span>
                        {(rejectedTxKyc.has(prop.id) || unreadProperties.has(prop.id)) && (
                          <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span style={{ backgroundColor: '#EEF2FF', color: '#0335ff' }}
                        className="text-xs font-medium px-2 py-1 rounded-full">
                        {typeLabel(prop.operation_type)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium px-2 py-1 rounded-full"
                        style={{ backgroundColor: `${statusColor(prop.status)}20`, color: statusColor(prop.status) }}>
                        {prop.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400 text-right">
                      {(prop.sale_price || prop.purchase_price)
                        ? `€${(prop.operation_type === 'sale' && prop.sale_price
                            ? prop.sale_price
                            : prop.purchase_price || 0).toLocaleString('de-DE')}`
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        )}

        {/* Good to know */}
        <h2 className="text-gray-700 font-semibold mb-3">Good to know</h2>
        <RssFeed />

      </div>

      {/* Mobile bottom navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-2 flex justify-around z-10">
  {NAV_ITEMS.map(item => item.href === '/notifications' ? (
    <button key={item.href}
      onClick={() => setShowNotifications(v => !v)}
      className="flex flex-col items-center gap-1 px-3 py-1 relative"
      style={showNotifications ? { color: '#0335ff' } : { color: '#9CA3AF' }}>
      {item.icon}
      <span className="text-xs">{item.label}</span>
      {unreadCount > 0 && (
        <span className="absolute -top-1 right-1 min-w-[16px] h-[16px] rounded-full text-white flex items-center justify-center px-1"
          style={{ backgroundColor: '#EF4444', fontSize: '9px', fontWeight: 700 }}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </button>
  ) : (
    <Link key={item.href} href={item.href}
      className="flex flex-col items-center gap-1 px-3 py-1"
      style={item.href === '/dashboard' ? { color: '#0335ff' } : { color: '#9CA3AF' }}>
      {item.icon}
      <span className="text-xs">{item.label}</span>
    </Link>
  ))}
  {showNotifications && (
    <NotificationsDropdown
      notifications={notifications}
      unreadCount={unreadCount}
      onClose={() => setShowNotifications(false)}
    />
  )}
</div>

    </main>
  )
}