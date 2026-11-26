'use client'

import { useEffect, useRef } from 'react'
import { drawConstruction, nodes, viewport } from './model-geometry'

type Props = {
  progress: number
  activeStage: number
  onSelect: (index: number) => void
}

export function ConstructionModel({ progress, activeStage, onSelect }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const currentProgress = useRef(progress)
  const repaint = useRef<(() => void) | null>(null)

  useEffect(() => {
    const surface = canvas.current
    if (!surface) return
    const ctx = surface.getContext('2d')
    if (!ctx) return
    let frame = 0
    const render = () => {
      frame = 0
      const rect = surface.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = Math.round(rect.width * ratio)
      const height = Math.round(rect.height * ratio)
      if (surface.width !== width || surface.height !== height) {
        surface.width = width
        surface.height = height
      }
      ctx.setTransform(
        width / viewport.width,
        0,
        0,
        height / viewport.height,
        0,
        0,
      )
      drawConstruction(ctx, currentProgress.current)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render)
    }
    repaint.current = schedule
    const observer = new ResizeObserver(schedule)
    observer.observe(surface)
    schedule()
    return () => {
      observer.disconnect()
      window.cancelAnimationFrame(frame)
      repaint.current = null
    }
  }, [])

  useEffect(() => {
    currentProgress.current = progress
    repaint.current?.()
  }, [progress])

  return (
    <div
      className="construction-model"
      role="group"
      aria-label="Узлы интерактивной модели корпуса"
    >
      <canvas
        ref={canvas}
        width={viewport.width}
        height={viewport.height}
        role="img"
        aria-label="Аксонометрический разрез трёхпролётного производственного корпуса со световыми фонарями"
      />
      <svg
        className="construction-leaders"
        viewBox="0 0 880 534"
        aria-hidden="true"
      >
        {nodes.map((node, index) => (
          <g
            key={node.name}
            className={index === activeStage ? 'selected' : undefined}
          >
            <path d={`M${node.x} ${node.y} L${node.left} ${node.top}`} />
            <circle cx={node.x} cy={node.y} r="2.6" />
          </g>
        ))}
      </svg>
      {nodes.map((node, index) => (
        <button
          className="construction-node"
          type="button"
          key={node.name}
          title={node.name}
          aria-label={`Узел ${index + 1}. ${node.name}`}
          aria-pressed={activeStage === index}
          onClick={() => onSelect(index)}
          style={{
            left: `${(100 * node.left) / viewport.width}%`,
            top: `${(100 * node.top) / viewport.height}%`,
          }}
        >
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        </button>
      ))}
    </div>
  )
}
