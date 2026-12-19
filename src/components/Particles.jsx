import { useEffect, useRef } from 'react'
import './Particles.css'

const DEFAULT_PARTICLE_COLORS = ['#ffffff']

export default function Particles({
  particleCount = 350,
  speed = 0.5,
  particleColors = DEFAULT_PARTICLE_COLORS,
  connectionDistance = 110,
}) {
  
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')

    if (!ctx) return

    let width = 0
    let height = 0
    let animationId
    let particles = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight

      const dpr = Math.min(window.devicePixelRatio || 1, 2)

      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = window.innerWidth <= 600
        ? 150
        : window.innerWidth <= 1024
          ? 250
          : particleCount

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * speed,
        vy: (Math.random() - 0.5) * speed,
        radius: Math.random() * 1.3 + 0.7,
        alpha: Math.random() * 0.35 + 0.45,
        color: particleColors[
          Math.floor(Math.random() * particleColors.length)
        ] || '#ffffff',
      }))
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)

      particles.forEach((particle) => {
        particle.x += particle.vx
        particle.y += particle.vy

        // Wrap around screen edges
        if (particle.x < 0) particle.x = width
        if (particle.x > width) particle.x = 0
        if (particle.y < 0) particle.y = height
        if (particle.y > height) particle.y = 0

        ctx.beginPath()
        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        )

        ctx.globalAlpha = particle.alpha
        ctx.fillStyle = particle.color
        ctx.fill()
      })

      // Draw subtle connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < connectionDistance) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)

            ctx.strokeStyle = '#ffffff'
            ctx.globalAlpha =
              (1 - distance / connectionDistance) * 0.13

            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        }
      }

      ctx.globalAlpha = 1
    }

    const animate = () => {
      if (!document.hidden) {
        draw()
      }

      animationId = requestAnimationFrame(animate)
    }

    resize()
    animate()

    window.addEventListener('resize', resize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [particleCount, speed, particleColors, connectionDistance])

  return (
    <canvas
      ref={canvasRef}
      className="particles-canvas"
      aria-hidden="true"
    />
  )
}