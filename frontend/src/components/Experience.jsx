import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import ExperienceModal from './ExperienceModal'

const experiences = [
  { num: '01', title: 'The Cupping Room',       tag: 'By Appointment', desc: 'Private guided tastings of 5 single-origin coffees with our head barista. A 90-minute sensory journey.' },
  { num: '02', title: 'Barista Masterclass',    tag: 'Weekly',         desc: 'From bean to cup — learn the science and artistry of brewing. Saturdays, 10 AM. Limited to 8 guests.' },
  { num: '03', title: 'The Quiet Corner',       tag: 'Daily',          desc: "A dedicated no-laptop, no-call zone. Newspapers, jazz, and the best espresso you've ever had." },
  { num: '04', title: 'Private Reserve Dining', tag: 'Weekends',       desc: "Our intimate 8-seat chef's table for seasonal brunch pairings and coffee cocktail evenings." },
]

function ExperienceCanvas() {
  const mountRef = useRef(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / el.clientHeight, 0.1, 100)
    camera.position.z = 5

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    // ── Bright interconnected nodes ──
    const nodeCount = 60
    const positions = []
    const nodeObjects = []

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * 10
      const y = (Math.random() - 0.5) * 6
      const z = (Math.random() - 0.5) * 4
      positions.push(new THREE.Vector3(x, y, z))

      const size = Math.random() * 0.06 + 0.03
      const geo = new THREE.SphereGeometry(size, 8, 8)
      // Vary brightness — some bright gold, some dim
      const brightness = Math.random()
      const color = brightness > 0.7 ? 0xc9a84c : brightness > 0.4 ? 0x8a6830 : 0x4a3818
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.4 + brightness * 0.6 })
      const mesh = new THREE.Mesh(geo, mat)
      mesh.position.copy(positions[i])
      mesh.userData = { originalPos: positions[i].clone(), speed: Math.random() * 0.003 + 0.001, phase: Math.random() * Math.PI * 2 }
      scene.add(mesh)
      nodeObjects.push(mesh)
    }

    // ── Edges ──
    const edges = []
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (positions[i].distanceTo(positions[j]) < 2.2) {
          const geo = new THREE.BufferGeometry().setFromPoints([positions[i], positions[j]])
          const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xc9a84c, transparent: true, opacity: 0.15 }))
          scene.add(line)
          edges.push({ line, i, j })
        }
      }
    }

    const onResize = () => {
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, el.clientHeight)
    }
    window.addEventListener('resize', onResize)

    let raf
    const clock = new THREE.Clock()
    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      nodeObjects.forEach((node) => {
        const { originalPos, speed, phase } = node.userData
        node.position.x = originalPos.x + Math.sin(t * speed + phase) * 0.4
        node.position.y = originalPos.y + Math.cos(t * speed * 0.7 + phase) * 0.3
      })
      edges.forEach(({ line, i, j }) => line.geometry.setFromPoints([nodeObjects[i].position, nodeObjects[j].position]))
      scene.rotation.y = t * 0.018
      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="absolute inset-0 w-full h-full" />
}

export default function Experience() {
  const [modalExp, setModalExp] = useState(null)
  const sectionRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('visible', e.isIntersecting)),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <section id="experience" ref={sectionRef} className="py-36 px-6 relative overflow-hidden" style={{ background: '#0d0905' }}>
        <ExperienceCanvas />
        {/* Lighter overlay so Three.js is clearly visible */}
        <div className="absolute inset-0" style={{ background: 'rgba(13,9,5,0.55)' }} />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="max-w-xl mb-24 reveal">
            <p className="font-body text-[10px] tracking-[0.5em] uppercase mb-5" style={{ color: '#c9a84c' }}>The Experience</p>
            <h2 className="font-display font-light leading-tight" style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', letterSpacing: '-0.02em' }}>
              More than<br /><span className="italic" style={{ color: '#c9a84c' }}>a cup of coffee</span>
            </h2>
            <p className="font-body text-sm font-light mt-6" style={{ color: 'rgba(250,248,243,0.4)', lineHeight: '1.9' }}>
              The glowing lattice above is rendered live in your browser using Three.js — 60 nodes animating in real-time 3D.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px" style={{ background: 'rgba(201,168,76,0.12)' }}>
            {experiences.map((exp, idx) => (
              <div key={exp.num}
                className="reveal group p-10 transition-all duration-500 cursor-pointer"
                style={{ background: 'rgba(13,9,5,0.85)', transitionDelay: `${idx * 0.1}s` }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(26,17,8,0.95)' }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(13,9,5,0.85)' }}
              >
                <div className="font-display text-6xl font-light mb-6" style={{ color: 'rgba(201,168,76,0.2)', lineHeight: 1 }}>{exp.num}</div>
                <span className="font-body text-[9px] tracking-[0.35em] uppercase px-3 py-1 border mb-5 inline-block"
                  style={{ borderColor: 'rgba(201,168,76,0.3)', color: 'rgba(201,168,76,0.6)' }}>{exp.tag}</span>
                <h3 className="font-display text-2xl font-light mb-4" style={{ letterSpacing: '-0.01em' }}>{exp.title}</h3>
                <p className="font-body text-sm font-light leading-relaxed mb-8" style={{ color: 'rgba(250,248,243,0.5)', lineHeight: '1.8' }}>{exp.desc}</p>

                {/* Learn More — now opens modal */}
                <button
                  onClick={() => setModalExp(exp.num)}
                  className="flex items-center gap-3 group-hover:gap-5 transition-all duration-300"
                >
                  <span className="font-body text-[10px] tracking-widest uppercase" style={{ color: '#c9a84c' }}>Learn More</span>
                  <svg width="24" height="8" viewBox="0 0 24 8" fill="none" style={{ color: '#c9a84c' }}>
                    <path d="M0 4H22M19 1L23 4L19 7" stroke="currentColor" strokeWidth="0.8" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Hours strip */}
          <div className="mt-20 p-10 reveal" style={{ transitionDelay: '0.4s', background: 'rgba(201,168,76,0.04)', border: '1px solid rgba(201,168,76,0.12)' }}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              {[
                { day: 'Monday – Friday', hours: '7:00 AM – 10:00 PM' },
                { day: 'Saturday', hours: '8:00 AM – 11:00 PM' },
                { day: 'Sunday', hours: '9:00 AM – 9:00 PM' },
                { day: 'Reservations', hours: '+91 98765 43210' },
              ].map((h) => (
                <div key={h.day}>
                  <p className="font-body text-[10px] tracking-widest uppercase mb-2" style={{ color: 'rgba(201,168,76,0.5)' }}>{h.day}</p>
                  <p className="font-display text-lg font-light">{h.hours}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {modalExp && <ExperienceModal expNum={modalExp} onClose={() => setModalExp(null)} />}
    </>
  )
}
