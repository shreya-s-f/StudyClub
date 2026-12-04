import { useEffect, useRef } from 'react'
import { useTheme } from '../contexts/ThemeContext'

// Light Pink, Pure White & Light Blue Palette Only
const PALETTE = {
  pinkSoft: 'rgba(251, 207, 232, 0.72)',
  pinkGlow: 'rgba(244, 114, 182, 0.56)',
  pinkStroke: 'rgba(236, 72, 153, 0.52)',
  pinkFill: 'rgba(253, 242, 248, 0.84)',
  blueSoft: 'rgba(186, 230, 253, 0.72)',
  blueGlow: 'rgba(96, 165, 250, 0.56)',
  blueStroke: 'rgba(56, 189, 248, 0.52)',
  blueFill: 'rgba(240, 249, 255, 0.84)',
  whitePure: 'rgba(255, 255, 255, 0.96)',
  whiteSoft: 'rgba(255, 255, 255, 0.75)'
}

function drawSparkle(ctx, x, y, r, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = color
  ctx.beginPath()
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
    ctx.lineTo(Math.cos(angle + Math.PI / 4) * (r * 0.28), Math.sin(angle + Math.PI / 4) * (r * 0.28))
  }
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawOpenBook(ctx, x, y, size, tilt, tone) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)

  const stroke = tone === 'pink' ? PALETTE.pinkStroke : PALETTE.blueStroke
  const fill = tone === 'pink' ? PALETTE.pinkFill : PALETTE.blueFill
  const w = size
  const h = size * 0.68

  // Soft outer glow
  ctx.shadowColor = tone === 'pink' ? 'rgba(244, 114, 182, 0.25)' : 'rgba(96, 165, 250, 0.25)'
  ctx.shadowBlur = 18

  // Left page
  ctx.fillStyle = fill
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1.6
  ctx.beginPath()
  ctx.moveTo(0, -h * 0.38)
  ctx.quadraticCurveTo(-w * 0.52, -h * 0.58, -w, -h * 0.34)
  ctx.lineTo(-w, h * 0.42)
  ctx.quadraticCurveTo(-w * 0.52, h * 0.22, 0, h * 0.44)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Right page
  ctx.beginPath()
  ctx.moveTo(0, -h * 0.38)
  ctx.quadraticCurveTo(w * 0.52, -h * 0.58, w, -h * 0.34)
  ctx.lineTo(w, h * 0.42)
  ctx.quadraticCurveTo(w * 0.52, h * 0.22, 0, h * 0.44)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Subtle page lines
  ctx.shadowBlur = 0
  ctx.lineWidth = 1
  for (let i = -1; i <= 1; i++) {
    const ly = i * (h * 0.17)
    ctx.beginPath()
    ctx.moveTo(-w * 0.78, ly)
    ctx.lineTo(-w * 0.22, ly + 2)
    ctx.moveTo(w * 0.22, ly + 2)
    ctx.lineTo(w * 0.78, ly)
    ctx.stroke()
  }
  ctx.restore()
}

function drawGradCap(ctx, x, y, size, tilt, tone) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)

  const stroke = tone === 'pink' ? PALETTE.pinkStroke : PALETTE.blueStroke
  const fill = tone === 'pink' ? PALETTE.pinkFill : PALETTE.blueFill

  ctx.shadowColor = tone === 'pink' ? 'rgba(244, 114, 182, 0.22)' : 'rgba(96, 165, 250, 0.22)'
  ctx.shadowBlur = 16
  ctx.fillStyle = fill
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1.6

  // Mortarboard diamond top
  ctx.beginPath()
  ctx.moveTo(0, -size * 0.48)
  ctx.lineTo(size * 0.95, 0)
  ctx.lineTo(0, size * 0.48)
  ctx.lineTo(-size * 0.95, 0)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()

  // Cap base
  ctx.beginPath()
  ctx.moveTo(-size * 0.48, size * 0.24)
  ctx.lineTo(-size * 0.48, size * 0.54)
  ctx.quadraticCurveTo(0, size * 0.74, size * 0.48, size * 0.54)
  ctx.lineTo(size * 0.48, size * 0.24)
  ctx.stroke()

  // Tassel
  ctx.beginPath()
  ctx.moveTo(size * 0.72, size * 0.12)
  ctx.lineTo(size * 0.72, size * 0.62)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(size * 0.72, size * 0.66, 3.2, 0, Math.PI * 2)
  ctx.fillStyle = stroke
  ctx.fill()

  ctx.restore()
}

function drawKnowledgeAtom(ctx, x, y, radius, time, tone) {
  ctx.save()
  ctx.translate(x, y)

  const primary = tone === 'pink' ? PALETTE.pinkStroke : PALETTE.blueStroke
  const secondary = tone === 'pink' ? PALETTE.blueStroke : PALETTE.pinkStroke

  // Nucleus
  const nucGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.28)
  nucGrad.addColorStop(0, PALETTE.whitePure)
  nucGrad.addColorStop(1, primary)
  ctx.fillStyle = nucGrad
  ctx.beginPath()
  ctx.arc(0, 0, radius * 0.22, 0, Math.PI * 2)
  ctx.fill()

  // 3 Orbiting Study Rings
  for (let i = 0; i < 3; i++) {
    ctx.save()
    ctx.rotate((i * Math.PI) / 3 + time * 0.25)
    ctx.strokeStyle = i % 2 === 0 ? primary : secondary
    ctx.lineWidth = 1.35
    ctx.beginPath()
    ctx.ellipse(0, 0, radius, radius * 0.38, 0, 0, Math.PI * 2)
    ctx.stroke()

    // Orbiting spark
    const angle = time * (1.2 + i * 0.35) + i * 2.1
    const ex = Math.cos(angle) * radius
    const ey = Math.sin(angle) * (radius * 0.38)
    ctx.fillStyle = PALETTE.whitePure
    ctx.beginPath()
    ctx.arc(ex, ey, 3.4, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }

  ctx.restore()
}

function drawFlashcard(ctx, x, y, size, tilt, tone) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(tilt)

  const w = size * 1.45
  const h = size * 0.95
  const stroke = tone === 'pink' ? PALETTE.pinkStroke : PALETTE.blueStroke
  const fill = tone === 'pink' ? PALETTE.pinkFill : PALETTE.blueFill

  ctx.shadowColor = tone === 'pink' ? 'rgba(244, 114, 182, 0.2)' : 'rgba(96, 165, 250, 0.2)'
  ctx.shadowBlur = 14
  ctx.fillStyle = fill
  ctx.strokeStyle = stroke
  ctx.lineWidth = 1.5

  ctx.beginPath()
  ctx.roundRect(-w / 2, -h / 2, w, h, 10)
  ctx.fill()
  ctx.stroke()

  ctx.shadowBlur = 0
  ctx.lineWidth = 1.1
  ctx.beginPath()
  ctx.moveTo(-w * 0.34, -h * 0.14)
  ctx.lineTo(w * 0.34, -h * 0.14)
  ctx.moveTo(-w * 0.34, h * 0.12)
  ctx.lineTo(w * 0.16, h * 0.12)
  ctx.stroke()

  ctx.restore()
}

export default function ThreeDBackground() {
  const canvasRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight

    const syncSize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    syncSize()

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / width - 0.5) * 2
      mouse.targetY = (e.clientY / height - 0.5) * 2
    }

    window.addEventListener('resize', syncSize)
    window.addEventListener('mousemove', handleMouseMove)

    // StudyClub floating objects (Books, Grad Caps, Knowledge Atoms, Flashcards)
    const studyItems = [
      { kind: 'book', x: 0.10, y: 0.18, size: 38, speed: 0.95, phase: 0.2, depth: 1.0, tone: 'pink' },
      { kind: 'atom', x: 0.88, y: 0.18, size: 46, speed: 0.8, phase: 1.4, depth: 1.2, tone: 'blue' },
      { kind: 'cap', x: 0.86, y: 0.79, size: 36, speed: 1.0, phase: 2.7, depth: 1.1, tone: 'pink' },
      { kind: 'card', x: 0.12, y: 0.81, size: 36, speed: 0.85, phase: 3.9, depth: 0.95, tone: 'blue' },
      { kind: 'atom', x: 0.50, y: 0.13, size: 34, speed: 0.75, phase: 2.0, depth: 0.85, tone: 'pink' },
      { kind: 'book', x: 0.52, y: 0.86, size: 34, speed: 0.9, phase: 4.8, depth: 0.9, tone: 'blue' },
      { kind: 'cap', x: 0.30, y: 0.32, size: 28, speed: 0.82, phase: 1.1, depth: 0.75, tone: 'blue' },
      { kind: 'card', x: 0.71, y: 0.36, size: 30, speed: 0.88, phase: 2.5, depth: 0.8, tone: 'pink' },
      { kind: 'book', x: 0.28, y: 0.66, size: 30, speed: 0.78, phase: 5.2, depth: 0.8, tone: 'pink' },
      { kind: 'atom', x: 0.70, y: 0.64, size: 32, speed: 0.72, phase: 0.7, depth: 0.9, tone: 'blue' },
      { kind: 'card', x: 0.92, y: 0.48, size: 28, speed: 0.92, phase: 3.3, depth: 0.85, tone: 'pink' },
      { kind: 'cap', x: 0.06, y: 0.50, size: 28, speed: 0.86, phase: 4.1, depth: 0.85, tone: 'blue' }
    ]

    // Collaborative Study Constellation Nodes (Light Pink, White, Light Blue)
    const nodes = Array.from({ length: 58 }, (_, i) => ({
      x: Math.random() * 1.1 - 0.05,
      y: Math.random() * 1.1 - 0.05,
      vx: (Math.random() - 0.5) * 0.00042,
      vy: (Math.random() - 0.5) * 0.00042,
      r: Math.random() * 3.5 + 2.4,
      tone: i % 3 === 0 ? 'pink' : i % 3 === 1 ? 'blue' : 'white',
      sparkle: i % 3 === 0
    }))

    // Rising Pastel Study Micro-Sparkles
    const risers = Array.from({ length: 26 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: 0.00045 + Math.random() * 0.0005,
      r: Math.random() * 4 + 2,
      sway: Math.random() * Math.PI * 2,
      tone: i % 3 === 0 ? 'pink' : i % 3 === 1 ? 'blue' : 'white'
    }))

    // Soft Floating Bokeh Orbs (White, Light Pink, Light Blue)
    const orbs = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 105 + (i % 4) * 60,
      speed: 0.32 + (i % 3) * 0.14,
      phase: i * 0.8,
      tone: i % 3 === 0 ? 'pink' : i % 3 === 1 ? 'blue' : 'white'
    }))

    let time = 0

    const render = () => {
      time += 0.016
      mouse.x += (mouse.targetX - mouse.x) * 0.045
      mouse.y += (mouse.targetY - mouse.y) * 0.045

      ctx.clearRect(0, 0, width, height)

      // 1. Radiant Light Pink -> Pure White -> Light Blue Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, width, height)
      if (theme === 'dark') {
        bgGrad.addColorStop(0, '#1B1526')
        bgGrad.addColorStop(0.5, '#191D2E')
        bgGrad.addColorStop(1, '#132033')
      } else {
        bgGrad.addColorStop(0, '#FFF2F8')
        bgGrad.addColorStop(0.5, '#FFFFFF')
        bgGrad.addColorStop(1, '#EDF7FF')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // 2. Soft Drifting Pastel Orbs (Light Pink, White, Light Blue)
      for (const orb of orbs) {
        const ox = orb.x * width + Math.sin(time * orb.speed + orb.phase) * 38 + mouse.x * 22
        const oy = orb.y * height + Math.cos(time * orb.speed + orb.phase) * 32 + mouse.y * 22
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, orb.r)
        if (orb.tone === 'pink') {
          g.addColorStop(0, theme === 'dark' ? 'rgba(244, 114, 182, 0.14)' : 'rgba(251, 207, 232, 0.45)')
        } else if (orb.tone === 'blue') {
          g.addColorStop(0, theme === 'dark' ? 'rgba(96, 165, 250, 0.14)' : 'rgba(186, 230, 253, 0.48)')
        } else {
          g.addColorStop(0, theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.85)')
        }
        g.addColorStop(1, 'rgba(255, 255, 255, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(ox, oy, orb.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // 3. Collaborative Study Constellation (Peer Connections)
      const projectedNodes = nodes.map((n) => {
        n.x += n.vx
        n.y += n.vy
        if (n.x < -0.05) n.x = 1.05
        if (n.x > 1.05) n.x = -0.05
        if (n.y < -0.05) n.y = 1.05
        if (n.y > 1.05) n.y = -0.05
        return {
          sx: n.x * width + mouse.x * 18,
          sy: n.y * height + mouse.y * 18,
          n
        }
      })

      for (let i = 0; i < projectedNodes.length; i++) {
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const a = projectedNodes[i]
          const b = projectedNodes[j]
          const dx = a.sx - b.sx
          const dy = a.sy - b.sy
          const dist = Math.hypot(dx, dy)
          if (dist < 175) {
            const alpha = (1 - dist / 175) * (theme === 'dark' ? 0.26 : 0.42)
            ctx.strokeStyle = (i + j) % 2 === 0
              ? `rgba(244, 114, 182, ${alpha})`
              : `rgba(96, 165, 250, ${alpha})`
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.moveTo(a.sx, a.sy)
            ctx.lineTo(b.sx, b.sy)
            ctx.stroke()
          }
        }
      }

      for (const { sx, sy, n } of projectedNodes) {
        const color = n.tone === 'pink'
          ? PALETTE.pinkGlow
          : n.tone === 'blue'
            ? PALETTE.blueGlow
            : PALETTE.whitePure

        if (n.sparkle) {
          const pulse = 1 + Math.sin(time * 2.2 + n.x * 10) * 0.25
          drawSparkle(ctx, sx, sy, n.r * 2.3 * pulse, color)
        } else {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(sx, sy, n.r, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 3b. Rising Pastel Micro-Sparkles
      for (const r of risers) {
        r.y -= r.vy
        if (r.y < -0.05) {
          r.y = 1.05
          r.x = Math.random()
        }
        const rx = r.x * width + Math.sin(time * 1.4 + r.sway) * 18 + mouse.x * 14
        const ry = r.y * height + mouse.y * 14
        const col = r.tone === 'pink' ? PALETTE.pinkGlow : r.tone === 'blue' ? PALETTE.blueGlow : PALETTE.whitePure
        drawSparkle(ctx, rx, ry, r.r * 1.8, col)
      }

      // 4. Floating StudyClub Icons (Open Books, Grad Caps, Knowledge Atoms, Flashcards)
      for (const item of studyItems) {
        const floatX = Math.cos(time * item.speed * 0.7 + item.phase) * 16
        const floatY = Math.sin(time * item.speed * 1.1 + item.phase) * 20
        const tilt = Math.sin(time * item.speed * 0.8 + item.phase) * 0.18
        const ix = item.x * width + floatX + mouse.x * 26 * item.depth
        const iy = item.y * height + floatY + mouse.y * 26 * item.depth

        if (item.kind === 'book') {
          drawOpenBook(ctx, ix, iy, item.size, tilt, item.tone)
        } else if (item.kind === 'cap') {
          drawGradCap(ctx, ix, iy, item.size, tilt, item.tone)
        } else if (item.kind === 'atom') {
          drawKnowledgeAtom(ctx, ix, iy, item.size, time + item.phase, item.tone)
        } else if (item.kind === 'card') {
          drawFlashcard(ctx, ix, iy, item.size, tilt, item.tone)
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', syncSize)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none'
      }}
    />
  )
}
