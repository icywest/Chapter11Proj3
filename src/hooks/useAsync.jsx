import { useState, useEffect, useCallback, useRef } from 'react'

/**
 * Custom hook for handling async operations with loading/error states
 * @param {Function} asyncFunction - Async function to execute
 * @param {boolean} immediate - Execute immediately on mount
 * @returns {Object} State and control functions
 */
export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState('idle')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  
  // Track if component is mounted
  const isMountedRef = useRef(true)

  // Execute the async function
  const execute = useCallback(async (...params) => {
    setStatus('pending')
    setData(null)
    setError(null)

    try {
      const response = await asyncFunction(...params)
      
      if (isMountedRef.current) {
        setData(response)
        setStatus('success')
      }
      
      return response
    } catch (error) {
      if (isMountedRef.current) {
        setError(error)
        setStatus('error')
      }
      throw error
    }
  }, [asyncFunction])

  // Execute on mount if immediate is true
  useEffect(() => {
    if (immediate) {
      execute()
    }

    return () => {
      isMountedRef.current = false
    }
  }, [execute, immediate])

  return {
    execute,
    status,
    data,
    error,
    isIdle: status === 'idle',
    isPending: status === 'pending',
    isSuccess: status === 'success',
    isError: status === 'error'
  }
}