import PropTypes from 'prop-types'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

// Button Component
export const Button = ({ children, variant = 'default', size = 'default', className = '', ...props }) => {
  const variants = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    success: 'bg-green-600 text-white hover:bg-green-700',
  }
  const sizes = {
    default: 'h-10 px-4 py-2',
    sm: 'h-9 px-3 text-sm',
    lg: 'h-11 px-8',
    icon: 'h-10 w-10',
    xs: 'h-7 px-2 text-xs',
  }
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

Button.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.string,
  size: PropTypes.string,
  className: PropTypes.string,
}

// Card Component
export const Card = ({ children, className = '' }) => (
  <div className={`rounded-lg border bg-card text-card-foreground shadow-sm ${className}`}>
    {children}
  </div>
)

Card.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
}

// Input Component
export const Input = ({ className = '', ...props }) => (
  <input
    className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  />
)

Input.propTypes = {
  className: PropTypes.string,
}

// Label Component
export const Label = ({ children, className = '', ...props }) => (
  <label className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`} {...props}>
    {children}
  </label>
)

Label.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
}

// Select Component
export const Select = ({ children, className = '', ...props }) => (
  <select
    className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    {...props}
  >
    {children}
  </select>
)

Select.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
}

// Checkbox Component
export const Checkbox = ({ checked, onChange, id, className = '' }) => (
  <input
    type="checkbox"
    id={id}
    checked={checked}
    onChange={onChange}
    className={`h-4 w-4 rounded border border-input bg-background text-primary focus:ring-2 focus:ring-ring cursor-pointer ${className}`}
  />
)

Checkbox.propTypes = {
  checked: PropTypes.bool,
  onChange: PropTypes.func,
  id: PropTypes.string,
  className: PropTypes.string,
}

// Accordion Component
export const Accordion = ({ title, children, defaultOpen = false, badge = null }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  return (
    <div className={`rounded-lg border overflow-hidden transition-all duration-200 ${isOpen ? 'border-border shadow-sm' : 'border-border/60 hover:border-border'}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between p-3 sm:p-4 text-left transition-all duration-200 ${isOpen ? 'bg-muted/50' : 'bg-background hover:bg-muted/30'}`}
      >
        <div className="flex items-center gap-2">
          <h6 className={`font-medium text-sm transition-colors duration-200 ${isOpen ? 'text-foreground' : 'text-muted-foreground'}`}>{title}</h6>
          {badge && <span className="px-1.5 py-0.5 text-[10px] font-medium bg-primary/10 text-primary rounded">{badge}</span>}
        </div>
        <div className={`flex items-center justify-center h-6 w-6 rounded-md transition-all duration-200 ${isOpen ? 'bg-primary/10 rotate-180' : 'bg-transparent'}`}>
          <ChevronDown className={`h-4 w-4 transition-colors duration-200 ${isOpen ? 'text-primary' : 'text-muted-foreground'}`} />
        </div>
      </button>
      <div className={`grid transition-all duration-200 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <div className="px-3 sm:px-4 py-3 sm:py-4 border-t border-border/50 bg-background">{children}</div>
        </div>
      </div>
    </div>
  )
}

Accordion.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  defaultOpen: PropTypes.bool,
  badge: PropTypes.string,
}

// Tooltip Component
export const Tooltip = ({ children, content, position = 'top' }) => {
  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  }
  return (
    <div className="relative group">
      {children}
      <div className={`absolute ${positions[position]} px-2 py-1 text-xs bg-foreground text-background rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50`}>
        {content}
        <div className={`absolute w-2 h-2 bg-foreground rotate-45 ${position === 'top' ? 'top-full left-1/2 -translate-x-1/2 -mt-1' : position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 -mb-1' : ''}`} />
      </div>
    </div>
  )
}

Tooltip.propTypes = {
  children: PropTypes.node.isRequired,
  content: PropTypes.string.isRequired,
  position: PropTypes.oneOf(['top', 'bottom', 'left', 'right']),
}

// Badge Component
export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    outline: 'border border-input bg-background',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  )
}

Badge.propTypes = {
  children: PropTypes.node,
  variant: PropTypes.string,
  className: PropTypes.string,
}

// Tabs Component
export const Tabs = ({ tabs, activeTab, onChange, className = '' }) => (
  <div className={`flex rounded-lg border border-input bg-muted p-1 ${className}`}>
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        onClick={() => onChange(tab.id)}
        className={`flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200 ${activeTab === tab.id
          ? 'bg-background text-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground'
          }`}
      >
        {tab.icon && <span className="mr-1.5">{tab.icon}</span>}
        {tab.label}
      </button>
    ))}
  </div>
)

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    icon: PropTypes.node,
  })).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  className: PropTypes.string,
}

// Progress Bar Component
export const Progress = ({ value, max = 100, className = '', showLabel = false }) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100)
  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Progress</span>
          <span>{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="h-2 bg-secondary rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300 ease-out rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

Progress.propTypes = {
  value: PropTypes.number.isRequired,
  max: PropTypes.number,
  className: PropTypes.string,
  showLabel: PropTypes.bool,
}

// Divider Component
export const Divider = ({ className = '', label = '' }) => (
  <div className={`flex items-center ${className}`}>
    <div className="flex-1 border-t border-border" />
    {label && <span className="px-3 text-xs text-muted-foreground">{label}</span>}
    <div className="flex-1 border-t border-border" />
  </div>
)

Divider.propTypes = {
  className: PropTypes.string,
  label: PropTypes.string,
}

// Empty State Component
export const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    {icon && <div className="mb-4 text-muted-foreground">{icon}</div>}
    <h3 className="text-lg font-medium mb-1">{title}</h3>
    {description && <p className="text-sm text-muted-foreground mb-4 max-w-sm">{description}</p>}
    {action}
  </div>
)

EmptyState.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  action: PropTypes.node,
}
