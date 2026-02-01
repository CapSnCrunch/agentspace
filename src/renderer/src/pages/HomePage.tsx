import { Github, Loader2 } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import { useEffect, useRef } from 'react'

function HomePage(): React.ReactElement {
  const { login, isLoading, error } = useAuthStore()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleGithubLogin = async (): Promise<void> => {
    await login()
  }

  // Dot animation
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    let mouse = { x: -1000, y: -1000 }
    const mouseRadius = 150
    let dots: Array<{
      x: number
      y: number
      originX: number
      originY: number
      vx: number
      vy: number
      radius: number
      opacity: number
    }> = []

    const resize = (): void => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initDots()
    }

    const initDots = (): void => {
      const numDots = Math.floor((canvas.width * canvas.height) / 8000)
      dots = []
      for (let i = 0; i < numDots; i++) {
        const x = Math.random() * canvas.width
        const y = Math.random() * canvas.height
        dots.push({
          x,
          y,
          originX: x,
          originY: y,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: Math.random() * 2.5 + 1.5,
          opacity: Math.random() * 0.4 + 0.2
        })
      }
    }

    const handleMouseMove = (e: MouseEvent): void => {
      mouse.x = e.clientX
      mouse.y = e.clientY
    }

    const handleMouseLeave = (): void => {
      mouse.x = -1000
      mouse.y = -1000
    }

    const animate = (): void => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      dots.forEach((dot) => {
        // Calculate distance from mouse
        const dx = mouse.x - dot.x
        const dy = mouse.y - dot.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        // Repel from cursor
        if (distance < mouseRadius) {
          const force = (mouseRadius - distance) / mouseRadius
          const angle = Math.atan2(dy, dx)
          dot.x -= Math.cos(angle) * force * 8
          dot.y -= Math.sin(angle) * force * 8
        } else {
          // Slowly drift back towards origin with some wandering
          dot.x += dot.vx
          dot.y += dot.vy

          // Gentle pull back to origin
          dot.x += (dot.originX - dot.x) * 0.01
          dot.y += (dot.originY - dot.y) * 0.01
        }

        // Update origin slowly for wandering effect
        dot.originX += dot.vx * 0.5
        dot.originY += dot.vy * 0.5

        // Wrap origin around edges
        if (dot.originX < 0) dot.originX = canvas.width
        if (dot.originX > canvas.width) dot.originX = 0
        if (dot.originY < 0) dot.originY = canvas.height
        if (dot.originY > canvas.height) dot.originY = 0

        // Keep dots in bounds
        dot.x = Math.max(0, Math.min(canvas.width, dot.x))
        dot.y = Math.max(0, Math.min(canvas.height, dot.y))

        // Draw dot - warm dark gray, more pronounced
        ctx.beginPath()
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(75, 68, 60, ${dot.opacity})`
        ctx.fill()
      })

      // Draw connections between nearby dots
      dots.forEach((dot, i) => {
        dots.slice(i + 1).forEach((other) => {
          const dx = dot.x - other.x
          const dy = dot.y - other.y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < 100) {
            ctx.beginPath()
            ctx.moveTo(dot.x, dot.y)
            ctx.lineTo(other.x, other.y)
            ctx.strokeStyle = `rgba(75, 68, 60, ${0.15 * (1 - distance / 100)})`
            ctx.lineWidth = 1
            ctx.stroke()
          }
        })

        // Draw connection to cursor if close
        const dxMouse = mouse.x - dot.x
        const dyMouse = mouse.y - dot.y
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse)
        if (distMouse < mouseRadius) {
          ctx.beginPath()
          ctx.moveTo(dot.x, dot.y)
          ctx.lineTo(mouse.x, mouse.y)
          ctx.strokeStyle = `rgba(180, 120, 80, ${0.3 * (1 - distMouse / mouseRadius)})`
          ctx.lineWidth = 1
          ctx.stroke()
        }
      })

      animationId = requestAnimationFrame(animate)
    }

    resize()
    animate()

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseleave', handleMouseLeave)
      cancelAnimationFrame(animationId)
    }
  }, [])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
      {/* Dot animation canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none"
      />

      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50/30 via-transparent to-amber-50/20 pointer-events-none" />

      {/* Window drag region - taller to accommodate traffic lights */}
      <div className="absolute top-0 left-0 right-0 h-12 drag-region" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-8 select-none">
        {/* Logo / Title */}
        <div className="flex flex-col items-center gap-4">
          <h1 className="text-8xl tracking-tight text-foreground" style={{ fontFamily: 'Laika, sans-serif' }}>
            Agentspace
          </h1>

          <p className="text-muted-foreground text-lg max-w-md text-center">
            Orchestrate AI coding agents across workspaces with git-backed task tracking
          </p>
        </div>

        {/* Login button */}
        <button
          onClick={handleGithubLogin}
          disabled={isLoading}
          className="no-drag flex items-center gap-3 px-6 py-3 bg-foreground text-background rounded-xl font-medium
                     hover:bg-foreground/90 transition-all duration-200 shadow-lg shadow-foreground/10
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : (
            <Github className="w-5 h-5" />
          )}
          <span>{isLoading ? 'Waiting for GitHub...' : 'Login with GitHub'}</span>
        </button>

        {/* Error message */}
        {error && (
          <p className="text-sm text-red-500 bg-red-50 px-4 py-2 rounded-lg">
            {error}
          </p>
        )}

        {/* Subtle footer text */}
        <p className="text-sm text-muted-foreground/60 mt-8">
          Powered by{' '}
          <a
            href="https://steveyegge.github.io/beads/"
            target="_blank"
            rel="noopener noreferrer"
            className="no-drag font-semibold text-primary/70 hover:text-primary transition-colors"
          >
            Beads
          </a>
        </p>
      </div>
    </div>
  )
}

export default HomePage
