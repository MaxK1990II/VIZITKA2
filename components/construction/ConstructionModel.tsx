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
      <style>{`
        .construction-model{position:relative;isolation:isolate;width:100%;aspect-ratio:880/534;min-width:0}
        .construction-model canvas,.construction-model .construction-leaders{display:block;position:absolute;inset:0;width:100%;height:100%}
        .construction-leaders{pointer-events:none}
        .construction-leaders path{stroke:#31463c;stroke-width:1.5;fill:none;paint-order:stroke;filter:drop-shadow(0 .7px .3px #f7f5e9)}
        .construction-leaders circle{fill:#35473c;stroke:#f4f1e6;stroke-width:1}
        .construction-leaders .selected path{stroke:#a94313;stroke-width:2}
        .construction-leaders .selected circle{fill:#da5b18}
        .construction-model .construction-node{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;padding:0;border:none;cursor:pointer;background:transparent;display:grid;place-items:center;border-radius:50%;color:#2d4037}
        .construction-node span{display:grid;place-items:center;width:25px;height:25px;border:1px solid #778578;border-radius:50%;background:#f5f3e9;font:600 10px/1 ui-monospace,Consolas,monospace;letter-spacing:.01em;box-shadow:0 1px 3px #282e2018;transition:background .14s,color .14s,box-shadow .14s}
        .construction-node[aria-pressed=true] span,.construction-node:hover span{color:#211f16;border-color:#d66329;background:#ff9855;box-shadow:0 0 0 3px #f4f1e4b0}
        .construction-model .construction-node:focus-visible{outline:2px solid #a53e0a;outline-offset:-5px}
        @media(max-width:520px){.construction-node span{width:22px;height:22px;font-size:9px}}
        @media(prefers-reduced-motion:reduce){.construction-node span{transition:none}}
      `}</style>
    </div>
  )
}
