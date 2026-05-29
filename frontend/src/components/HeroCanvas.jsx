import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function HeroCanvas() {
  const mountRef = useRef(null)

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    // Scene
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0f0a06, 0.035)

    const camera = new THREE.PerspectiveCamera(60, el.clientWidth / el.clientHeight, 0.1, 100)
    camera.position.set(0, 0, 8)

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(el.clientWidth, el.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    el.appendChild(renderer.domElement)

    // ── Gold floating orb particles ──
    const orbCount = 120
    const orbGeo = new THREE.BufferGeometry()
    const orbPositions = new Float32Array(orbCount * 3)
    const orbSizes = new Float32Array(orbCount)
    const orbSpeeds = new Float32Array(orbCount)
    const orbPhases = new Float32Array(orbCount)

    for (let i = 0; i < orbCount; i++) {
      orbPositions[i * 3] = (Math.random() - 0.5) * 20
      orbPositions[i * 3 + 1] = (Math.random() - 0.5) * 12
      orbPositions[i * 3 + 2] = (Math.random() - 0.5) * 10
      orbSizes[i] = Math.random() * 4 + 1
      orbSpeeds[i] = Math.random() * 0.3 + 0.05
      orbPhases[i] = Math.random() * Math.PI * 2
    }

    orbGeo.setAttribute('position', new THREE.BufferAttribute(orbPositions, 3))
    orbGeo.setAttribute('size', new THREE.BufferAttribute(orbSizes, 1))

    const orbMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0xc9a84c) } },
      vertexShader: `
        attribute float size;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          float speed = size * 0.04;
          pos.y += sin(uTime * speed + pos.x) * 0.3;
          pos.x += cos(uTime * speed * 0.7 + pos.z) * 0.2;
          vAlpha = (sin(uTime * speed + pos.y) + 1.0) * 0.3 + 0.1;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = size * (300.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d) * vAlpha;
          gl_FragColor = vec4(uColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const orbs = new THREE.Points(orbGeo, orbMat)
    scene.add(orbs)

    // ── Steam/smoke wisps ──
    const steamCount = 60
    const steamGeo = new THREE.BufferGeometry()
    const steamPos = new Float32Array(steamCount * 3)
    const steamSizes = new Float32Array(steamCount)

    for (let i = 0; i < steamCount; i++) {
      steamPos[i * 3] = (Math.random() - 0.5) * 6
      steamPos[i * 3 + 1] = Math.random() * 8 - 2
      steamPos[i * 3 + 2] = (Math.random() - 0.5) * 4 - 2
      steamSizes[i] = Math.random() * 20 + 8
    }

    steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3))
    steamGeo.setAttribute('size', new THREE.BufferAttribute(steamSizes, 1))

    const steamMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float size;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          float t = uTime * 0.08 + pos.x * 0.5;
          pos.y = mod(pos.y + uTime * 0.12 * (0.5 + size * 0.02), 10.0) - 2.0;
          pos.x += sin(t + pos.y * 0.3) * 0.6;
          vAlpha = smoothstep(0.0, 2.0, pos.y + 2.0) * smoothstep(8.0, 4.0, pos.y + 2.0) * 0.12;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = size * (200.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.1, d) * vAlpha;
          gl_FragColor = vec4(0.9, 0.85, 0.75, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })

    const steam = new THREE.Points(steamGeo, steamMat)
    scene.add(steam)

    // ── Large atmospheric bokeh rings ──
    const ringCount = 8
    const rings = []
    for (let i = 0; i < ringCount; i++) {
      const radius = Math.random() * 2 + 0.5
      const ringGeo = new THREE.TorusGeometry(radius, 0.015, 8, 80)
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xc9a84c,
        transparent: true,
        opacity: Math.random() * 0.07 + 0.02,
      })
      const ring = new THREE.Mesh(ringGeo, ringMat)
      ring.position.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 4 - 2
      )
      ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0)
      ring.userData = {
        rotSpeed: (Math.random() - 0.5) * 0.002,
        floatSpeed: Math.random() * 0.003 + 0.001,
        phase: Math.random() * Math.PI * 2,
      }
      scene.add(ring)
      rings.push(ring)
    }

    // ── Central glowing sphere (coffee) ──
    const sphereGeo = new THREE.SphereGeometry(1.4, 64, 64)
    const sphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(0x3d2b18) },
        uColor2: { value: new THREE.Color(0xc9a84c) },
        uColor3: { value: new THREE.Color(0x1a1108) },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        uniform vec3 uColor3;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vPosition;

        float noise(vec3 p) {
          return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
        }

        void main() {
          // Swirling coffee surface
          float t = uTime * 0.15;
          float swirl = sin(vUv.x * 6.0 + t + vUv.y * 4.0) * 0.5 + 0.5;
          float swirl2 = cos(vUv.y * 8.0 - t * 1.3 + vUv.x * 3.0) * 0.5 + 0.5;
          float pattern = (swirl + swirl2) * 0.5;

          vec3 col = mix(uColor3, uColor1, pattern);
          col = mix(col, uColor2 * 0.4, pattern * pattern * 0.3);

          // Rim / Fresnel glow
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 3.0);
          col += uColor2 * fresnel * 0.6;

          // Top highlight
          float highlight = smoothstep(0.7, 1.0, vNormal.y) * 0.15;
          col += vec3(0.9, 0.8, 0.6) * highlight;

          gl_FragColor = vec4(col, 0.92);
        }
      `,
      transparent: true,
    })

    const sphere = new THREE.Mesh(sphereGeo, sphereMat)
    sphere.position.set(0, -0.3, -1)
    scene.add(sphere)

    // ── Glow halo behind sphere ──
    const glowGeo = new THREE.SphereGeometry(2.0, 32, 32)
    const glowMat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vNormal;
        void main() {
          float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
          float pulse = sin(uTime * 0.5) * 0.1 + 0.9;
          gl_FragColor = vec4(0.79, 0.66, 0.30, fresnel * 0.15 * pulse);
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const glow = new THREE.Mesh(glowGeo, glowMat)
    glow.position.copy(sphere.position)
    scene.add(glow)

    // ── Mouse interaction ──
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }
    const onMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2
      mouse.targetY = -(e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('mousemove', onMouseMove)

    // ── Resize ──
    const onResize = () => {
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(el.clientWidth, el.clientHeight)
    }
    window.addEventListener('resize', onResize)

    // ── Animation loop ──
    let raf
    const clock = new THREE.Clock()

    const animate = () => {
      raf = requestAnimationFrame(animate)
      const t = clock.getElapsedTime()

      // Lerp mouse
      mouse.x += (mouse.targetX - mouse.x) * 0.04
      mouse.y += (mouse.targetY - mouse.y) * 0.04

      // Update shader uniforms
      orbMat.uniforms.uTime.value = t
      steamMat.uniforms.uTime.value = t
      sphereMat.uniforms.uTime.value = t
      glowMat.uniforms.uTime.value = t

      // Camera drift
      camera.position.x = mouse.x * 0.8
      camera.position.y = mouse.y * 0.5
      camera.lookAt(0, 0, 0)

      // Sphere slow rotation
      sphere.rotation.y = t * 0.08
      sphere.rotation.x = Math.sin(t * 0.05) * 0.1
      glow.rotation.y = t * 0.05

      // Animate rings
      rings.forEach((ring, i) => {
        ring.rotation.z += ring.userData.rotSpeed
        ring.position.y += Math.sin(t * ring.userData.floatSpeed + ring.userData.phase) * 0.002
      })

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} id="hero-canvas" />
}
