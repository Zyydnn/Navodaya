import { useEffect, useState } from 'react'

type Options = {
  speed?: number
  startDelay?: number
  enabled?: boolean
  onDone?: () => void
}

/** Types out `text` character by character once `enabled` becomes true. */
export function useTypewriter(text: string, { speed = 45, startDelay = 0, enabled = true, onDone }: Options = {}) {
  const [typed, setTyped] = useState('')

  useEffect(() => {
    if (!enabled) {
      setTyped('')
      return
    }

    let index = 0
    let interval: ReturnType<typeof setInterval>
    const timeout = setTimeout(() => {
      interval = setInterval(() => {
        index += 1
        setTyped(text.slice(0, index))
        if (index >= text.length) {
          clearInterval(interval)
          onDone?.()
        }
      }, speed)
    }, startDelay)

    return () => {
      clearTimeout(timeout)
      clearInterval(interval)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, speed, startDelay, enabled])

  return { typed, done: typed.length === text.length }
}
