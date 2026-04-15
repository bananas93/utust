import Link from 'next/link'

export default function AssistantPage() {
  return (
    <main style={{ backgroundColor: '#fffdee' }} className="min-h-screen flex flex-col pb-24 md:pb-8">

      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center gap-4">
          <Link href="/advisory" style={{ color: '#0335ff' }} className="text-sm">
            ← Advisory
          </Link>
          <span className="text-gray-300">|</span>
          <span className="text-gray-700 font-medium text-sm">HANNA — AI Assistant</span>
        </div>
      </div>

      {/* Chat embed */}
      <div className="flex-1 flex flex-col items-center px-4 pt-6 gap-4">
        <div className="w-full max-w-5xl">
          <h1 className="text-2xl font-bold text-gray-800 mb-1">HANNA</h1>
          <p className="text-gray-400 text-sm mb-4">
            Your UTRUST AI assistant — ask anything about Spanish property investment
          </p>
        </div>

        <iframe
          src="https://app.fastbots.ai/embed/cm9l72ff10499rik8n9xtfltr"
          allow="microphone"
          className="w-full rounded-2xl shadow-md border border-gray-100"
          style={{
            maxWidth: '1200px',
            height: '75vh',
            minHeight: '500px',
          }}
        />

        {/* Disclaimer */}
        <div className="flex items-start gap-3 max-w-5xl w-full bg-white border border-gray-200 rounded-xl px-4 py-3">
          <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-white text-xs font-bold mt-0.5"
            style={{ backgroundColor: '#0335ff' }}>
            i
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-gray-600">Disclaimer:</strong> AI responses are for general
            information only and do not constitute legal or financial advice. For personalised support,
            contact us at{' '}
            <a href="mailto:contact@utrust.es" style={{ color: '#0335ff' }}>contact@utrust.es</a>.
          </p>
        </div>
      </div>
    </main>
  )
}