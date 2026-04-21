'use client'

import React, { useCallback, useRef, useState } from 'react'

interface ResizableDividerProps {
  position: 'left' | 'right'
  currentWidth: number
  onResize: (newWidth: number) => void
  minWidth?: number
  maxWidth?: number
}

const ResizableDivider = React.memo(
  ({
    position,
    currentWidth,
    onResize,
    minWidth = 150,
    maxWidth = 600,
  }: ResizableDividerProps) => {
    const [isDragging, setIsDragging] = useState(false)
    const startXRef = useRef<number>(0)
    const startWidthRef = useRef<number>(currentWidth)

    // Default widths for double-click reset
    const defaultWidth = position === 'left' ? 240 : 320

    // Handle mouse drag start
    const handleMouseDown = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        setIsDragging(true)
        startXRef.current = e.clientX
        startWidthRef.current = currentWidth
      },
      [currentWidth]
    )

    // Handle touch drag start
    const handleTouchStart = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (e.touches.length > 0) {
          setIsDragging(true)
          startXRef.current = e.touches[0].clientX
          startWidthRef.current = currentWidth
          e.preventDefault()
        }
      },
      [currentWidth]
    )

    // Handle double-click reset
    const handleDoubleClick = useCallback(() => {
      onResize(defaultWidth)
    }, [onResize, defaultWidth])

    // Handle mouse/touch move
    const handleMouseMove = useCallback(
      (e: MouseEvent) => {
        if (!isDragging) return

        const delta = e.clientX - startXRef.current
        let newWidth = startWidthRef.current + delta

        // Constrain to min/max
        newWidth = Math.max(minWidth, Math.min(maxWidth, newWidth))

        onResize(newWidth)
      },
      [isDragging, minWidth, maxWidth, onResize]
    )

    // Handle touch move
    const handleTouchMove = useCallback(
      (e: TouchEvent) => {
        if (!isDragging || e.touches.length === 0) return

        const delta = e.touches[0].clientX - startXRef.current
        let newWidth = startWidthRef.current + delta

        // Constrain to min/max
        newWidth = Math.max(minWidth, Math.min(maxWidth, newWidth))

        onResize(newWidth)
        e.preventDefault()
      },
      [isDragging, minWidth, maxWidth, onResize]
    )

    // Handle drag end
    const handleMouseUp = useCallback(() => {
      setIsDragging(false)
    }, [])

    // Setup and cleanup event listeners
    React.useEffect(() => {
      if (isDragging) {
        document.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseup', handleMouseUp)
        document.addEventListener('touchmove', handleTouchMove)
        document.addEventListener('touchend', handleMouseUp)

        return () => {
          document.removeEventListener('mousemove', handleMouseMove)
          document.removeEventListener('mouseup', handleMouseUp)
          document.removeEventListener('touchmove', handleTouchMove)
          document.removeEventListener('touchend', handleMouseUp)
        }
      }
    }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove])

    return (
      <div
        role="separator"
        aria-orientation="vertical"
        className={`
          w-px flex-shrink-0 border-r border-border/30 transition-colors
          cursor-col-resize
          hover:w-1 hover:bg-border/50
          active:bg-primary/30
          select-none
        `}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onDoubleClick={handleDoubleClick}
      />
    )
  }
)

ResizableDivider.displayName = 'ResizableDivider'

export default ResizableDivider
