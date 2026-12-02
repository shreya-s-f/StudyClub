import { useEffect, useRef } from 'react'
import { useTheme } from '../contexts/ThemeContext'

// 3D Geometry helpers for rotating study crystals & orbital quantum rings
const OCTAHEDRON_VERTICES = [
  [0, 1.3, 0],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 0, -1],
  [0, -1.3, 0]
]

const OCTAHEDRON_EDGES = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [5, 1], [5, 2], [5, 3], [5, 4],
  [1, 2], [2, 3], [3, 4], [4, 1]
]

const CUBE_VERTICES = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
]

const CUBE_EDGES = [
  [0, 1], [1, 2], [2, 3], [3, 0],
  [4, 5], [5, 6], [6, 7], [7, 4],
  [0, 4], [1, 5], [2, 6], [3, 7]
]

function rotate3D(point, rx, ry, rz) {
  let [x, y, z] = point

  // Rotate X
  const cosX = Math.cos(rx)
  const sinX = Math.sin(rx)
  const y1 = y * cosX - z * sinX
  const z1 = y * sinX + z * cosX
  y = y1
  z = z1

  // Rotate Y
  const cosY = Math.cos(ry)
  const sinY = Math.sin(ry)
  const x2 = x * cosY + z * sinY
  const z2 = -x * sinY + z * cosY
  x = x2
  z = z2

  // Rotate Z
  const cosZ = Math.cos(rz)
  const sinZ = Math.sin(rz)
  const x3 = x * cosZ - y * sinZ
  const y3 = x * sinZ + y * cosZ

  return [x3, y3, z]
}

export default function ThreeDBackground() {
  const canvasRef = useRef(null)
  const { theme } = useTheme()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationFrameId
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / width - 0.5) * 2
      mouse.targetY = (e.clientY / height - 0.5) * 2
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)

    // Floating 3D Knowledge Polyhedra (Atoms, Crystals, Study Cubes)
    const shapes = [
      { type: 'octa', x: 0.16, y: 0.22, z: 120, size: 58, rx: 0.4, ry: 0.2, rz: 0, vrX: 0.005, vrY: 0.008, color: 'pink', floatOffset: 0 },
      { type: 'cube', x: 0.84, y: 0.20, z: 160, size: 50, rx: 0.8, ry: 0.5, rz: 0.2, vrX: 0.004, vrY: -0.006, color: 'blue', floatOffset: 1.5 },
      { type: 'octa', x: 0.82, y: 0.78, z: 100, size: 64, rx: 0.2, ry: 0.9, rz: 0.4, vrX: -0.006, vrY: 0.005, color: 'pink', floatOffset: 3.1 },
      { type: 'cube', x: 0.18, y: 0.80, z: 150, size: 46, rx: 0.5, ry: 0.3, rz: 0.7, vrX: 0.005, vrY: 0.006, color: 'blue', floatOffset: 4.2 },
      { type: 'octa', x: 0.50, y: 0.46, z: 220, size: 74, rx: 0.3, ry: 0.6, rz: 0.1, vrX: 0.003, vrY: 0.004, color: 'blue', floatOffset: 2.3 }
    ]

    // Floating 3D Knowledge Particles
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.random() - 0.5) * 1600,
      y: (Math.random() - 0.5) * 1000,
      z: Math.random() * 600 + 80,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      vz: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 3.5 + 2,
      tone: i % 3 === 0 ? 'pink' : i % 3 === 1 ? 'blue' : 'white'
    }))

    let time = 0

    const render = () => {
      time += 0.016
      mouse.x += (mouse.targetX - mouse.x) * 0.04
      mouse.y += (mouse.targetY - mouse.y) * 0.04

      ctx.clearRect(0, 0, width, height)

      const isDark = theme === 'dark'

      // Soft Pastel Gradient Backdrop (Light Pink, White & Light Blue)
      const bgGrad = ctx.createLinearGradient(0, 0, width, height)
      if (isDark) {
        bgGrad.addColorStop(0, '#14111D')
        bgGrad.addColorStop(0.5, '#191626')
        bgGrad.addColorStop(1, '#121A2B')
      } else {
        bgGrad.addColorStop(0, '#FFF1F7')
        bgGrad.addColorStop(0.48, '#FFFFFF')
        bgGrad.addColorStop(1, '#EBF5FF')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient 3D Aura Glows
      const drawGlow = (cx, cy, r, color) => {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
        g.addColorStop(0, color)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(cx, cy, r, 0, Math.PI * 2)
        ctx.fill()
      }

      drawGlow(
        width * 0.18 + mouse.x * 30,
        height * 0.22 + mouse.y * 30,
        width * 0.34,
        isDark ? 'rgba(244, 114, 182, 0.14)' : 'rgba(249, 168, 212, 0.32)'
      )
      drawGlow(
        width * 0.82 - mouse.x * 30,
        height * 0.78 - mouse.y * 30,
        width * 0.36,
        isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(147, 197, 253, 0.34)'
      )

      const focalLength = 480

      // Draw 3D Knowledge Particles & Constellation Links
      const projectedParticles = particles.map((p) => {
        p.x += p.vx
        p.y += p.vy
        p.z += p.vz

        if (p.x > 850) p.x = -850
        if (p.x < -850) p.x = 850
        if (p.y > 550) p.y = -550
        if (p.y < -550) p.y = 550
        if (p.z > 700) p.z = 80
        if (p.z < 80) p.z = 700

        const px = p.x + mouse.x * 45
        const py = p.y + mouse.y * 45
        const scale = focalLength / (focalLength + p.z)
        return {
          sx: width / 2 + px * scale,
          sy: height / 2 + py * scale,
          scale,
          p
        }
      })

      // Subtle 3D constellation lines
      for (let i = 0; i < projectedParticles.length; i++) {
        for (let j = i + 1; j < projectedParticles.length; j++) {
          const a = projectedParticles[i]
          const b = projectedParticles[j]
          const dx = a.sx - b.sx
          const dy = a.sy - b.sy
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 135) {
            const alpha = (1 - dist / 135) * (isDark ? 0.18 : 0.24)
            ctx.strokeStyle = i % 2 === 0
              ? `rgba(244, 114, 182, ${alpha})`
              : `rgba(96, 165, 250, ${alpha})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.sx, a.sy)
            ctx.lineTo(b.sx, b.sy)
            ctx.stroke()
          }
        }
      }

      // Draw particles
      for (const { sx, sy, scale, p } of projectedParticles) {
        const r = Math.max(1.2, p.radius * scale * 1.4)
        ctx.beginPath()
        ctx.arc(sx, sy, r, 0, Math.PI * 2)
        if (p.tone === 'pink') {
          ctx.fillStyle = isDark ? 'rgba(244, 114, 182, 0.55)' : 'rgba(236, 72, 153, 0.42)'
        } else if (p.tone === 'blue') {
          ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.55)' : 'rgba(56, 189, 248, 0.48)'
        } else {
          ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.4)' : 'rgba(255, 255, 255, 0.9)'
        }
        ctx.fill()
      }

      // Draw 3D Rotating Study Polyhedra + Quantum Orbital Rings
      for (const s of shapes) {
        s.rx += s.vrX
        s.ry += s.vrY

        const floatY = Math.sin(time * 1.1 + s.floatOffset) * 14
        const cx = s.x * width + mouse.x * (220 / s.z) * 18
        const cy = s.y * height + floatY + mouse.y * (220 / s.z) * 18

        const verts = s.type === 'octa' ? OCTAHEDRON_VERTICES : CUBE_VERTICES
        const edges = s.type === 'octa' ? OCTAHEDRON_EDGES : CUBE_EDGES

        const projected = verts.map((v) => {
          const [rx, ry, rz] = rotate3D(v, s.rx, s.ry, s.rz)
          const pScale = focalLength / (focalLength + s.z + rz * s.size)
          return [
            cx + rx * s.size * pScale,
            cy + ry * s.size * pScale
          ]
        })

        const strokeColor = s.color === 'pink'
          ? (isDark ? 'rgba(244, 114, 182, 0.38)' : 'rgba(236, 72, 153, 0.28)')
          : (isDark ? 'rgba(56, 189, 248, 0.38)' : 'rgba(14, 165, 233, 0.28)')

        ctx.strokeStyle = strokeColor
        ctx.lineWidth = 1.6

        ctx.beginPath()
        for (const [a, b] of edges) {
          ctx.moveTo(projected[a][0], projected[a][1])
          ctx.lineTo(projected[b][0], projected[b][1])
        }
        ctx.stroke()

        // Draw 3D tilted orbital ring around octahedrons (Quantum Study motif)
        if (s.type === 'octa') {
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(s.ry * 0.7)
          ctx.scale(1, 0.36)
          ctx.beginPath()
          ctx.arc(0, 0, s.size * 1.45, 0, Math.PI * 2)
          ctx.strokeStyle = s.color === 'pink'
            ? (isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(56, 189, 248, 0.22)')
            : (isDark ? 'rgba(244, 114, 182, 0.25)' : 'rgba(244, 114, 182, 0.22)')
          ctx.lineWidth = 1.2
          ctx.stroke()
          ctx.restore()
        }

        // Glow nodes on vertices
        ctx.fillStyle = s.color === 'pink'
          ? (isDark ? 'rgba(249, 168, 212, 0.65)' : 'rgba(236, 72, 153, 0.45)')
          : (isDark ? 'rgba(125, 211, 252, 0.65)' : 'rgba(14, 165, 233, 0.45)')
        for (const [px, py] of projected) {
          ctx.beginPath()
          ctx.arc(px, py, 2.5, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none'
      }}
    />
  )
}
