import PropTypes from 'prop-types'
import { useState } from 'react'
import { Download, Copy, Check } from 'lucide-react'
import { generateLandingHtml, generateNewsletterHtml } from '../utils/exporters.jsx'
import { Tooltip } from './ui.jsx'

const download = (content, filename) => {
  const blob = new Blob([content], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

const HtmlExporter = ({ state, onToast }) => {
  const [copiedType, setCopiedType] = useState(null)

  const handleDownloadLanding = () => {
    download(generateLandingHtml(state), 'landing.html')
    onToast?.('Landing page downloaded!', 'success')
  }

  const handleDownloadNewsletter = () => {
    download(generateNewsletterHtml(state), 'newsletter.html')
    onToast?.('Newsletter downloaded!', 'success')
  }

  const handleCopyLanding = async () => {
    try {
      await navigator.clipboard.writeText(generateLandingHtml(state))
      setCopiedType('landing')
      onToast?.('Landing page HTML copied to clipboard!', 'success')
      setTimeout(() => setCopiedType(null), 2000)
    } catch (err) {
      onToast?.('Failed to copy to clipboard', 'error')
    }
  }

  const handleCopyNewsletter = async () => {
    try {
      await navigator.clipboard.writeText(generateNewsletterHtml(state))
      setCopiedType('newsletter')
      onToast?.('Newsletter HTML copied to clipboard!', 'success')
      setTimeout(() => setCopiedType(null), 2000)
    } catch (err) {
      onToast?.('Failed to copy to clipboard', 'error')
    }
  }

  return (
    <div className="flex items-center gap-1 sm:gap-2">
      {/* Landing Page Actions */}
      <div className="flex items-center">
        <Tooltip content="Download Landing Page">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-8 sm:h-10 px-2.5 sm:px-3 text-xs sm:text-sm font-medium rounded-l-md bg-green-600 text-white hover:bg-green-700 transition-colors border-r border-green-700"
            onClick={handleDownloadLanding}
          >
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Landing</span>
            <span className="sm:hidden">LP</span>
          </button>
        </Tooltip>
        <Tooltip content="Copy Landing HTML">
          <button
            type="button"
            className="inline-flex items-center justify-center h-8 sm:h-10 px-2 text-xs sm:text-sm font-medium rounded-r-md bg-green-600 text-white hover:bg-green-700 transition-colors"
            onClick={handleCopyLanding}
          >
            {copiedType === 'landing' ? (
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            ) : (
              <Copy className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </button>
        </Tooltip>
      </div>

      {/* Newsletter Actions */}
      <div className="flex items-center">
        <Tooltip content="Download Newsletter">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 h-8 sm:h-10 px-2.5 sm:px-3 text-xs sm:text-sm font-medium rounded-l-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border-r border-border"
            onClick={handleDownloadNewsletter}
          >
            <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Newsletter</span>
            <span className="sm:hidden">NL</span>
          </button>
        </Tooltip>
        <Tooltip content="Copy Newsletter HTML">
          <button
            type="button"
            className="inline-flex items-center justify-center h-8 sm:h-10 px-2 text-xs sm:text-sm font-medium rounded-r-md bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
            onClick={handleCopyNewsletter}
          >
            {copiedType === 'newsletter' ? (
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            ) : (
              <Copy className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            )}
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

HtmlExporter.propTypes = {
  state: PropTypes.object.isRequired,
  onToast: PropTypes.func,
}

export default HtmlExporter
