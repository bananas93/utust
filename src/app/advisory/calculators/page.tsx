import Link from 'next/link'

const LOGO = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNzE1IiBoZWlnaHQ9IjIyOCIgdmlld0JveD0iMCAwIDcxNSAyMjgiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxwYXRoIGQ9Ik0zNDIuODUzIDgwLjY2MDJWMTE0LjAySDMwOS43ODdDMzAyLjQzOCAxMTQuMDIgMjk3LjIzNCAxMTUuMjQ0IDI5My4yNTMgMTE4LjMwNlYyMTAuMTI1TDMwMy4wNTEgMjIyLjk4VjIyNC41MUgyNTEuMDAyVjIyMi45OEwyNjAuMTg3IDIxMC4xMjVWMTAwLjU1NEwyNTEuOTIxIDgyLjgwM1Y4MS4yNzI5SDI5My4yNTVWMTE0LjAyMkMzMDEuODI3IDk3LjgwMDcgMzE2LjIxNyA4MC42NjIgMzM1LjgxMiA4MC42NjJIMzQyLjg1NEwzNDIuODUzIDgwLjY2MDJaTTQ5My45MTUgMjIzLjI4NFYyMjQuNTA4SDQ1OS42MjNMNDU0LjQxOCAyMDEuNTU0QzQ0NC42MiAyMTQuNzEzIDQyOC42OTkgMjI3LjU2OCA0MDUuNDMgMjI3LjU2OEMzODAuMDE3IDIyNy41NjggMzYzLjc5IDIxMC43MzQgMzYzLjc5IDE4Mi44ODNWMTAwLjU1M0wzNTUuMjE3IDgyLjgwMTJWODEuMjcxMkgzOTYuODU3VjE3Ni43NjFDMzk2Ljg1NyAxOTcuODgxIDQwOS4xMDQgMjA2LjE0NCA0MjcuMTY5IDIwNi4xNDRDNDM5LjQxNSAyMDYuMTQ0IDQ0OC4yOTQgMjAyLjE2NSA0NTMuNDk5IDE5Ny44ODFWMTAwLjU1M0w0NDUuMjMzIDgyLjgwMTJWODEuMjcxMkg0ODYuNTY3VjE5Ni4zNTFMNDkzLjkxNSAyMjMuMjg0Wk01MDkuMTAxIDE4Ni44NjJINTEyLjc3Nkw1MjYuNTU1IDIwMC42MzZDNTQwLjMzMiAyMTQuNDA5IDU0OC4yOTMgMjIwLjUzMSA1NjIuMzc3IDIyMC41MzFDNTc3Ljk5MSAyMjAuNTMxIDU4OC43MDkgMjExLjk2MSA1ODguNzA5IDE5Ni42NTdDNTg4LjcwOSAxODUuNjM5IDU4NC4xMTYgMTc4LjU5OSA1NzIuNDgyIDE3My4wOUM1NjAuODQ4IDE2Ny4yNzUgNTQzLjM5NSAxNjIuOTkxIDUzMC44NDIgMTU1Ljk1MUM1MTguMjg5IDE0OC45MTIgNTExLjg2IDEzNy44OTQgNTExLjg2IDEyMS42NzJDNTExLjg2IDk4LjEwNTMgNTMxLjE0OCA3OS40MzY1IDU2MC41NDIgNzkuNDM2NUM1NzAuMDMyIDc5LjQzNjUgNTc5LjUyNCA4MS4yNzI5IDU5MC4yNCA4MS4yNzI5SDYwMS44NzRMNjA4LjkxNiAxMTQuMzI3SDYwNS4yNDFMNTkyLjA3NyAxMDEuNzc4QzU3OC42MDQgODguOTIzMiA1NzIuMTc1IDg0Ljk0NCA1NTkuOTI5IDg0Ljk0NEM1NDYuMTUxIDg0Ljk0NCA1MzYuNjYgOTIuOTAyNCA1MzYuNjYgMTA1Ljc1NkM1MzYuNjYgMTE1Ljg1NSA1NDEuODY0IDEyMS45NzcgNTUyLjU4IDEyNy4xOEM1NjMuMjk2IDEzMi4zODMgNTgxLjM2MSAxMzYuOTc1IDU5My42MDggMTQzLjcwOEM2MDUuODU0IDE1MC43NDcgNjEzLjIwMyAxNjAuODQ2IDYxMy4yMDMgMTc4LjU5OEM2MTMuMjAzIDIwNS41MzEgNTkyLjA3NyAyMjYuMDM2IDU2MS43NjYgMjI2LjAzNkM1NDkuODI2IDIyNi4wMzYgNTQwLjAyNyAyMjQuNTA2IDUyOC4zOTIgMjI0LjUwNkg1MTcuNjc2TDUwOS4xMDMgMTg2Ljg2MUw1MDkuMTAxIDE4Ni44NjJaTTY2OC43NjggNDUuMTU3NEg2NzEuMjE2VjgxLjI3MjlINzExLjYzMlY5My44MjE1SDY3MS4yMTZWMTgyLjg4NUM2NzEuMjE2IDE5OC40OTQgNjc4LjI1OCAyMDcuMDY1IDY5NC43OTIgMjA3LjA2NUM3MDIuNDQ3IDIwNy4wNjUgNzA4LjU2OSAyMDUuMjI4IDcxMi44NTYgMjAyLjE2OEw3MTUgMjA0LjYxN0M3MDguMjYzIDIxNy4xNjYgNjk1LjA5OCAyMjcuNTcyIDY3NS44MSAyMjcuNTcyQzY1Ni41MjEgMjI3LjU3MiA2MzguMTUgMjE2Ljg1OSA2MzguMTUgMTg3Ljc4M1Y5My44MjMySDYxOC41NTVWOTAuNDU2OEw2NjguNzY4IDQ1LjE2MDlWNDUuMTU3NFpNMjQwLjkyOCAyMDIuMTY2QzIzNi42NDEgMjA1LjIyOCAyMzAuNTE5IDIwNy4wNjMgMjIyLjg2NCAyMDcuMDYzQzIwNi4zMyAyMDcuMDYzIDE5OS4yODggMTk4LjQ5NCAxOTkuMjg4IDE4Mi44ODNWOTMuODE5N0gyMzkuNzAyVjgxLjI3MTJIMTk5LjI4OFY2OS43MDM0QzE5OS4yODMgNTUuMzg3MSAxODcuNTc3IDQzLjgzNjkgMTczLjI1NyA0NC4wMTY1QzE2OS40NDQgNDQuMDY0IDE2NS42MjkgNDQuMTE4NiAxNjEuNjQxIDQ0LjE3NjdDMTUyLjAxOSA0NC4zMTQgMTQxLjY1NSA0NC40NjE5IDEyOC4xNDUgNDQuNTY0QzEyNy41NDggNDIuMjk5OCAxMjYuODYzIDQwLjEyIDEyNi4wODYgMzguMDEwN0MxMTkuNDUgMTkuOTc0IDEwNi4yNSA4LjA3NTIgODYuODU3NiAyLjY0MzQzQzcwLjc0MyAtMS44NjkyNSA1Ny4wOTI1IC0wLjU3MzM3NSA0OC40MjMxIDYuMjk1MTNDNDIuOTg1OCAxMC42MDE4IDQwLjAyNjcgMTYuODIyNCA0MC4zMDMzIDIzLjM1OTlDNDAuNjI5MSAzMS4wMzY1IDQ1LjYxMzggMzcuOTczNyA1NC4zMzc3IDQyLjg5NDlDNTguODIyMSA0NS40MjUgNjQuMjI3NyA0Ny4zODgyIDcwLjQwNDggNDguNzMzNEM3Ni45NTg4IDUwLjE1OTYgODQuMzc1OCA1MC44ODE0IDkyLjQ0OTkgNTAuODgxNEMxMDQuMzY5IDUwLjg4MTQgMTE0LjQ0IDUwLjg0OCAxMjMuMjE3IDUwLjc5MzRDMTIzLjI0OSA1MC45NTM2IDEyMy4yODEgNTEuMTE1NiAxMjMuMzExIDUxLjI3OTRDMTI2LjIxNSA2Ni44ODk4IDExNC4xMiA4MS4yNzQ3IDk4LjIzNTkgODEuMjc0N0g5MC4wMTA0VjgyLjgwNDhMOTguMjc2NCAxMDAuNTU2VjE5Ny44ODRDOTMuMDcxNiAyMDIuMTY4IDg0LjE5MjcgMjA2LjE0NyA3MS45NDYgMjA2LjE0N0M1My44ODE1IDIwNi4xNDcgNDEuNjM0OSAxOTcuODg0IDQxLjYzNDkgMTc2Ljc2NVY4MS4yNzEySDBWODIuODAxMkw4LjU3MjUgMTAwLjU1M1YxODIuODgzQzguNTcyNSAyMTAuNzM0IDI0Ljc5OTggMjI3LjU2OCA1MC4yMTI2IDIyNy41NjhDNzMuNDgxOSAyMjcuNTY4IDg5LjQwMjcgMjE0LjcxMyA5OS4yMDEyIDIwMS41NTRMMTA0LjQwNiAyMjQuNTA4SDEzOC42OThWMjIzLjI4NEwxMzEuMzQ5IDE5Ni4zNTFMMTMxLjI3NSA4MS4yNzEyQzEzMS4yNzUgODAuMzE1MSAxMzEuMzkgNjYuOTMzOCAxMzAuNzY2IDYwLjAwODlDMTMwLjQ3NCA1Ni43NjM5IDEzMC4wNjIgNTMuNjg0NSAxMjkuNTIzIDUwLjc0NzZDMTQyLjQwNyA1MC42NDczIDE1Mi40MTcgNTAuNTA0NiAxNjEuNzMzIDUwLjM3MDhDMTYxLjgzMyA1MC4zNzA4IDE2MS45MzMgNTAuMzY3MyAxNjIuMDM0IDUwLjM2NzNDMTcyLjI3OCA1MC4yMjEyIDE3Ny4yMzYgNjIuODQxOSAxNjkuNjMxIDY5LjcwMzRMMTQ2LjYyNyA5MC40NTVWOTMuODIxNUgxNjYuMjIyVjE4Ny43ODFDMTY2LjIyMiAyMTYuODU4IDE4My45OCAyMjcuNTcgMjAzLjg4MiAyMjcuNTdDMjIzLjc4MyAyMjcuNTcgMjM2LjMzNyAyMTcuMTY0IDI0My4wNzIgMjA0LjYxNkwyNDAuOTI4IDIwMi4xNjZaTTkyLjQ1MzQgNDQuNjgzOEM3Ny44NDMgNDQuNjgzOCA2NS43MTc4IDQyLjE5OTQgNTcuMzg2NiAzNy40OTgzQzUwLjU5NjYgMzMuNjY3IDQ2LjczMDQgMjguNTUyMiA0Ni40OTk3IDIzLjA5NThDNDYuMzA3NyAxOC41NjM3IDQ4LjQxMjUgMTQuMjA5NSA1Mi4yNzUyIDExLjE0OTRDNTUuNDI4IDguNjUyNzEgNTkuNzMyOCA3LjAyNDA2IDY0LjcyMjcgNi40Mzk1MUM2Ni4xNzkzIDYuMjY4NzIgNjcuNjkyMyA2LjE4NDIxIDY5LjI1ODEgNi4xODQyMUM3NC4wOTEzIDYuMTg0MjEgNzkuNDMgNi45OTU4OSA4NS4xODk2IDguNjA4N0M5NC42MTI4IDExLjI0OCAxMDIuNDQ5IDE1LjU3OTMgMTA4LjQ4IDIxLjQ4MTJDMTEzLjU4NiAyNi40NzgxIDExNy41NTQgMzIuNzYwMyAxMjAuMjcyIDQwLjE0ODJDMTIwLjgxNiA0MS42MjU0IDEyMS4yOTkgNDMuMTEzMiAxMjEuNzI5IDQ0LjYwNjNDMTEzLjMwOCA0NC42NTU2IDEwMy43MDUgNDQuNjg1NSA5Mi40NTM0IDQ0LjY4NTVWNDQuNjgzOFoiIGZpbGw9IiMwMzM1RkYiLz4KPC9zdmc+Cg=="

const CALCS = [
  {
    href: '/advisory/calculators/acquire',
    title: 'Acquire',
    description: 'Purchase costs, taxes and financing for new developments and resale properties',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    )
  },
  {
    href: '/advisory/calculators/operate',
    title: 'Operate',
    description: 'Short-term and long-term rental yield and ROI projections',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <line x1="12" y1="1" x2="12" y2="23"/>
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    )
  },
  {
    href: '/advisory/calculators/develop',
    title: 'Develop',
    description: 'Developer ROI — land and build costs versus gross development value',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="7" width="20" height="14" rx="2"/>
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
      </svg>
    )
  },
  {
    href: '/advisory/calculators/exit',
    title: 'Exit',
    description: 'Net proceeds, capital gains tax and return on original investment at sale',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
        <polyline points="17 6 23 6 23 12"/>
      </svg>
    )
  }
]

export default function CalculatorsLanding() {
  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen pb-24 md:pb-8">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory" style={{ color: '#0335ff' }} className="text-sm">← Advisory</Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">Investment Calculators</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Investment Calculators</h1>
        <p className="text-gray-400 text-sm mb-8">
          Full investment lifecycle — from acquisition to exit
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CALCS.map(calc => (
            <Link key={calc.href} href={calc.href}>
              <div className="bg-white rounded-2xl border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer h-full">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: '#EEF2FF', color: '#0335ff' }}>
                  {calc.icon}
                </div>
                <h3 className="text-gray-800 font-semibold mb-2">{calc.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{calc.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}