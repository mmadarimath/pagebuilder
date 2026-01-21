import { useState, useCallback, useRef, useEffect } from 'react'

// useUndo - Provides undo/redo functionality
export const useUndo = (initialState, maxHistory = 50) => {
  const [history, setHistory] = useState([initialState])
  const [currentIndex, setCurrentIndex] = useState(0)
  const isUndoRedo = useRef(false)

  const currentState = history[currentIndex]

  const setState = useCallback((newState) => {
    if (isUndoRedo.current) {
      isUndoRedo.current = false
      return
    }

    const state = typeof newState === 'function' ? newState(history[currentIndex]) : newState

    setHistory(prev => {
      const newHistory = prev.slice(0, currentIndex + 1)
      newHistory.push(state)
      if (newHistory.length > maxHistory) {
        newHistory.shift()
        return newHistory
      }
      return newHistory
    })
    setCurrentIndex(prev => Math.min(prev + 1, maxHistory - 1))
  }, [currentIndex, history, maxHistory])

  const undo = useCallback(() => {
    if (currentIndex > 0) {
      isUndoRedo.current = true
      setCurrentIndex(prev => prev - 1)
    }
  }, [currentIndex])

  const redo = useCallback(() => {
    if (currentIndex < history.length - 1) {
      isUndoRedo.current = true
      setCurrentIndex(prev => prev + 1)
    }
  }, [currentIndex, history.length])

  const canUndo = currentIndex > 0
  const canRedo = currentIndex < history.length - 1

  const reset = useCallback((newState) => {
    setHistory([newState])
    setCurrentIndex(0)
  }, [])

  return {
    state: currentState,
    setState,
    undo,
    redo,
    canUndo,
    canRedo,
    reset,
    historyLength: history.length,
    currentIndex,
  }
}

// useKeyboardShortcuts - Global keyboard shortcut handler
export const useKeyboardShortcuts = (shortcuts, deps = []) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      const ctrl = e.ctrlKey || e.metaKey
      const shift = e.shiftKey
      const alt = e.altKey

      for (const shortcut of shortcuts) {
        const match = (
          shortcut.key.toLowerCase() === key &&
          (shortcut.ctrl ?? false) === ctrl &&
          (shortcut.shift ?? false) === shift &&
          (shortcut.alt ?? false) === alt
        )

        if (match && (!shortcut.condition || shortcut.condition())) {
          e.preventDefault()
          shortcut.action()
          break
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcuts, ...deps])
}

// useToast - Toast notification system
export const useToast = () => {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = crypto.randomUUID()
    setToasts(prev => [...prev, { id, message, type, duration }])

    if (duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, duration)
    }

    return id
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = {
    success: (message, duration) => addToast(message, 'success', duration),
    error: (message, duration) => addToast(message, 'error', duration),
    warning: (message, duration) => addToast(message, 'warning', duration),
    info: (message, duration) => addToast(message, 'info', duration),
  }

  return { toasts, addToast, removeToast, toast }
}

// useLocalStorage - Synced localStorage hook
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error)
      return initialValue
    }
  })

  const setValue = useCallback((value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.warn(`Error setting localStorage key "${key}":`, error)
    }
  }, [key, storedValue])

  return [storedValue, setValue]
}

// useDebounce - Debounced value
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}

// useClipboard - Copy to clipboard hook
export const useClipboard = () => {
  const [copied, setCopied] = useState(false)

  const copy = useCallback(async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      return true
    } catch (error) {
      console.error('Failed to copy:', error)
      return false
    }
  }, [])

  return { copy, copied }
}

// useMediaQuery - Responsive breakpoint detection
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia(query).matches
    }
    return false
  })

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const handler = (e) => setMatches(e.matches)

    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [query])

  return matches
}

// useAutoSave - Auto-save with status indicator
export const useAutoSave = (data, saveFunction, delay = 1000) => {
  const [saveStatus, setSaveStatus] = useState('saved') // 'saved', 'saving', 'error'
  const timeoutRef = useRef(null)
  const lastSavedRef = useRef(JSON.stringify(data))

  useEffect(() => {
    const currentData = JSON.stringify(data)
    if (currentData === lastSavedRef.current) return

    setSaveStatus('saving')

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      try {
        saveFunction(data)
        lastSavedRef.current = currentData
        setSaveStatus('saved')
      } catch (error) {
        console.error('Auto-save failed:', error)
        setSaveStatus('error')
      }
    }, delay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [data, saveFunction, delay])

  return saveStatus
}
