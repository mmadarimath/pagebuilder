import PropTypes from 'prop-types'
import { Monitor, Smartphone, Tablet, ZoomIn, ZoomOut, Maximize2, RotateCcw } from 'lucide-react'
import { Button, Tooltip } from './ui.jsx'

const previewModes = [
  { id: 'desktop', icon: Monitor, label: 'Desktop', width: '100%' },
  { id: 'tablet', icon: Tablet, label: 'Tablet', width: '768px' },
  { id: 'mobile', icon: Smartphone, label: 'Mobile', width: '375px' },
]

const zoomLevels = [50, 75, 100, 125, 150]

const PreviewControls = ({
  previewMode,
  onPreviewModeChange,
  zoom,
  onZoomChange,
  onResetZoom,
  className = '',
}) => {
  const handleZoomIn = () => {
    const currentIndex = zoomLevels.indexOf(zoom)
    if (currentIndex < zoomLevels.length - 1) {
      onZoomChange(zoomLevels[currentIndex + 1])
    }
  }

  const handleZoomOut = () => {
    const currentIndex = zoomLevels.indexOf(zoom)
    if (currentIndex > 0) {
      onZoomChange(zoomLevels[currentIndex - 1])
    }
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Device Preview Modes */}
      <div className="flex items-center rounded-md border border-input bg-background p-0.5">
        {previewModes.map((mode) => {
          const Icon = mode.icon
          return (
            <Tooltip key={mode.id} content={mode.label}>
              <button
                type="button"
                onClick={() => onPreviewModeChange(mode.id)}
                className={`p-1.5 rounded transition-colors ${previewMode === mode.id
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
              >
                <Icon className="h-4 w-4" />
              </button>
            </Tooltip>
          )
        })}
      </div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-1 rounded-md border border-input bg-background p-0.5">
        <Tooltip content="Zoom out">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom === zoomLevels[0]}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        </Tooltip>

        <span className="text-xs font-medium text-muted-foreground min-w-[40px] text-center">
          {zoom}%
        </span>

        <Tooltip content="Zoom in">
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom === zoomLevels[zoomLevels.length - 1]}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </Tooltip>

        <Tooltip content="Reset zoom">
          <button
            type="button"
            onClick={onResetZoom}
            className="p-1.5 rounded text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

PreviewControls.propTypes = {
  previewMode: PropTypes.oneOf(['desktop', 'tablet', 'mobile']).isRequired,
  onPreviewModeChange: PropTypes.func.isRequired,
  zoom: PropTypes.number.isRequired,
  onZoomChange: PropTypes.func.isRequired,
  onResetZoom: PropTypes.func.isRequired,
  className: PropTypes.string,
}

export const getPreviewWidth = (mode) => {
  const modeConfig = previewModes.find(m => m.id === mode)
  return modeConfig?.width || '100%'
}

export default PreviewControls
