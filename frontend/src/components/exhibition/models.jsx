import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide } from 'three'
/* ───────── shared materials ───────── */
const Shell = ({ color = '#dfd3bd' }) => (
  <meshStandardMaterial color={color} metalness={0.8} roughness={0.28} envMapIntensity={1.3} />
)
const Dark = ({ color = '#0b1430' }) => (
  <meshStandardMaterial color={color} metalness={0.6} roughness={0.35} envMapIntensity={1} />
)
const Glow = ({ color, intensity = 2.4 }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={intensity} toneMapped={false} />
)
const Glass = ({ color = '#07262e' }) => (
  <meshPhysicalMaterial
    color={color}
    metalness={0.25}
    roughness={0.05}
    transparent
    opacity={0.82}
    envMapIntensity={1.6}
  />
)

/* ───────── models (front of every model faces +X) ───────── */
function AirCar({ accent }) {
  return (
    <group>
      <mesh scale={[2.6, 0.5, 0.9]}>
        <sphereGeometry args={[1, 48, 32]} />
        <Shell />
      </mesh>
      <mesh position={[0.15, 0.32, 0]} scale={[1, 0.45, 0.62]}>
        <sphereGeometry args={[1, 32, 24]} />
        <Glass />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[-0.4, 0, s * 1.25]} rotation={[0, -s * 0.32, 0]}>
            <boxGeometry args={[0.9, 0.05, 2.1]} />
            <Shell color="#a8c6c4" />
          </mesh>
          <mesh position={[-0.85, 0.02, s * 2.2]}>
            <boxGeometry args={[0.55, 0.07, 0.07]} />
            <Glow color={accent} />
          </mesh>
          {[1.1, -1.1].map((x) => (
            <group key={x} position={[x, -0.3, s * 0.95]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.3, 0.05, 16, 40]} />
                <Glow color={accent} />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
                <circleGeometry args={[0.27, 32]} />
                <meshBasicMaterial color={accent} transparent opacity={0.45} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <mesh position={[-2.2, 0.38, 0]} rotation={[0, 0, 0.45]}>
        <boxGeometry args={[0.55, 0.5, 0.05]} />
        <Shell color="#a8c6c4" />
      </mesh>
      <mesh position={[0, 0.02, 0]} scale={[2.62, 0.04, 0.92]}>
        <sphereGeometry args={[1, 48, 8]} />
        <Glow color={accent} intensity={1.6} />
      </mesh>
      <mesh position={[2.55, 0.02, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <Glow color="#ffffff" />
      </mesh>
    </group>
  )
}
function Maglev({ accent }) {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]} scale={[0.85, 1, 1]}>
        <capsuleGeometry args={[0.62, 3.6, 12, 32]} />
        <Shell />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <boxGeometry args={[3.4, 0.26, 1.3]} />
        <Glass color="#071a46" />
      </mesh>
      {[-1.2, -0.4, 0.4, 1.2].map((x) => (
        <mesh key={x} position={[x, 0.15, 0.66]}>
          <boxGeometry args={[0.6, 0.14, 0.02]} />
          <Glow color={accent} intensity={1.4} />
        </mesh>
      ))}
      <mesh position={[2.4, 0.05, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <Glow color="#ffffff" />
      </mesh>
      <mesh position={[0, -0.95, 0]}>
        <boxGeometry args={[7.4, 0.12, 1.0]} />
        <Dark />
      </mesh>
      {[0.35, -0.35].map((z) => (
        <mesh key={z} position={[0, -0.88, z]}>
          <boxGeometry args={[7.4, 0.03, 0.05]} />
          <Glow color={accent} />
        </mesh>
      ))}
      {[-1.4, 0, 1.4].map((x) => (
        <mesh key={x} position={[x, -0.66, 0]}>
          <boxGeometry args={[0.8, 0.12, 0.9]} />
          <Dark color="#0e3d47" />
        </mesh>
      ))}
    </group>
  )
}
function HoverBike({ accent }) {
  return (
    <group>
      <mesh position={[0, 0.1, 0]} scale={[1.7, 0.4, 0.5]}>
        <sphereGeometry args={[1, 40, 24]} />
        <Shell />
      </mesh>
      <mesh position={[1.6, 0.15, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.32, 0.9, 24]} />
        <Shell />
      </mesh>
      <mesh position={[-0.5, 0.5, 0]}>
        <boxGeometry args={[0.9, 0.12, 0.42]} />
        <Dark />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[-0.6, 0.12, s * 0.5]} scale={[1.1, 0.05, 0.06]}>
          <sphereGeometry args={[1, 16, 8]} />
          <Glow color={accent} />
        </mesh>
      ))}
      {[1.0, -1.0].map((x) => (
        <group key={x} position={[x, -0.45, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.55, 0.09, 16, 48]} />
            <Shell color="#a8c6c4" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.5, 40]} />
            <meshBasicMaterial color={accent} transparent opacity={0.5} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.4, 12]} />
            <Dark />
          </mesh>
        </group>
      ))}
      <mesh position={[0.85, 0.56, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.1, 12]} />
        <Shell />
      </mesh>
      {[0.55, -0.55].map((z) => (
        <mesh key={z} position={[0.85, 0.56, z]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.16, 12]} />
          <Glow color={accent} />
        </mesh>
      ))}
      <mesh position={[0.98, 0.78, 0]} rotation={[0, Math.PI / 2, -0.4]}>
        <planeGeometry args={[0.4, 0.22]} />
        <meshBasicMaterial color={accent} transparent opacity={0.7} side={DoubleSide} />
      </mesh>
    </group>
  )
}
function House({ accent }) {
  const warm = '#ffcf8a'
  return (
    <group>
      <mesh position={[0, -0.75, 0]}>
        <boxGeometry args={[4.8, 0.1, 3.4]} />
        <Dark />
      </mesh>
      <mesh position={[0, -0.2, 0]}>
        <boxGeometry args={[3.6, 1.0, 2.4]} />
        <Shell color="#e7eefc" />
      </mesh>
      <mesh position={[-0.5, 0.75, 0.1]}>
        <boxGeometry args={[2.4, 0.9, 2.0]} />
        <Dark color="#13265a" />
      </mesh>
      <mesh position={[-0.5, 0.75, 1.11]}>
        <boxGeometry args={[2.1, 0.62, 0.02]} />
        <Glow color={warm} intensity={1.6} />
      </mesh>
      <mesh position={[0.55, -0.2, 1.21]}>
        <boxGeometry args={[1.8, 0.7, 0.02]} />
        <Glow color={accent} intensity={1.8} />
      </mesh>
      <mesh position={[-1.1, -0.2, 1.21]}>
        <boxGeometry args={[0.9, 0.7, 0.02]} />
        <Glass />
      </mesh>
      <mesh position={[-0.5, 1.24, 0.1]}>
        <boxGeometry args={[2.8, 0.08, 2.4]} />
        <Dark />
      </mesh>
      <mesh position={[-0.5, 1.34, 0.1]} rotation={[0, 0, -0.08]}>
        <boxGeometry args={[2.3, 0.04, 1.7]} />
        <meshStandardMaterial
          color="#1a3f9a"
          metalness={0.9}
          roughness={0.15}
          emissive="#1a54c8"
          emissiveIntensity={0.4}
        />
      </mesh>
      {[
        [2.5, 1.0],
        [-2.5, -0.9],
      ].map(([x, z]) => (
        <group key={x} position={[x, -0.7, z]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.05, 0.06, 0.4, 8]} />
            <Dark color="#3a2a1a" />
          </mesh>
          <mesh position={[0, 0.7, 0]}>
            <sphereGeometry args={[0.38, 20, 16]} />
            <meshStandardMaterial color="#1b6b43" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
function Turbine({ accent }) {
  const rotor = useRef(null)
  useFrame((_, dt) => {
    if (rotor.current) rotor.current.rotation.x += dt * 1.2
  })
  return (
    <group>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.07, 0.16, 3.4, 24]} />
        <Shell />
      </mesh>
      <mesh position={[0, -1.65, 0]}>
        <cylinderGeometry args={[0.5, 0.6, 0.15, 32]} />
        <Dark />
      </mesh>
      <mesh position={[0, 1.68, 0]} rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.15, 0.55, 8, 20]} />
        <Shell />
      </mesh>
      <group ref={rotor} position={[0.5, 1.68, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <sphereGeometry args={[0.13, 20, 16]} />
          <Glow color={accent} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} rotation={[(i * Math.PI * 2) / 3, 0, 0]}>
            <mesh position={[0, 0.9, 0]}>
              <boxGeometry args={[0.03, 1.7, 0.16]} />
              <Shell />
            </mesh>
            <mesh position={[0, 1.7, 0]}>
              <boxGeometry args={[0.04, 0.1, 0.17]} />
              <Glow color={accent} />
            </mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, -0.9, 0.17]}>
        <boxGeometry args={[0.02, 1.4, 0.02]} />
        <Glow color={accent} intensity={1.5} />
      </mesh>
    </group>
  )
}
function Halo({ accent }) {
  const nodes = Array.from(
    {
      length: 10,
    },
    (_, i) => (i / 10) * Math.PI * 2,
  )
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.15, 0.11, 24, 96]} />
        <Shell />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[1.15, 0.06, 16, 64, Math.PI]} />
        <Shell color="#a8c6c4" />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.42, 64, 1, true, Math.PI / 2 - 0.85, 1.7]} />
        <meshPhysicalMaterial
          color={accent}
          transparent
          opacity={0.45}
          metalness={0.4}
          roughness={0.05}
          side={DoubleSide}
          emissive={accent}
          emissiveIntensity={0.35}
        />
      </mesh>
      {nodes.map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 1.17, 0.0, Math.sin(a) * 1.17]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <Glow color={accent} />
        </mesh>
      ))}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <Glow color={accent} />
      </mesh>
    </group>
  )
}
function Exo({ accent }) {
  return (
    <group>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.26, 24, 20]} />
        <Shell />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <capsuleGeometry args={[0.36, 0.7, 12, 24]} />
        <Shell />
      </mesh>
      <mesh position={[0.37, 0.7, 0]}>
        <sphereGeometry args={[0.13, 20, 16]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <sphereGeometry args={[0.32, 24, 20]} />
        <Dark color="#16254f" />
      </mesh>
      <mesh position={[-0.4, 0.5, 0]}>
        <boxGeometry args={[0.1, 1.3, 0.22]} />
        <Dark />
      </mesh>
      <mesh position={[-0.46, 0.5, 0]}>
        <boxGeometry args={[0.02, 1.2, 0.05]} />
        <Glow color={accent} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[0, 1.05, s * 0.52]}>
            <sphereGeometry args={[0.2, 20, 16]} />
            <Shell color="#a8c6c4" />
          </mesh>
          <mesh position={[0, 0.5, s * 0.62]}>
            <capsuleGeometry args={[0.1, 0.8, 8, 16]} />
            <Shell />
          </mesh>
          <mesh position={[0, -1.05, s * 0.24]}>
            <capsuleGeometry args={[0.14, 1.0, 8, 16]} />
            <Shell />
          </mesh>
          <mesh position={[0.02, -0.72, s * 0.24]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.17, 0.03, 12, 32]} />
            <Glow color={accent} />
          </mesh>
          <mesh position={[0.08, -1.65, s * 0.24]}>
            <boxGeometry args={[0.5, 0.1, 0.26]} />
            <Dark />
          </mesh>
        </group>
      ))}
    </group>
  )
}
function Robot({ accent }) {
  return (
    <group>
      <mesh position={[0, 1.45, 0]} scale={[1, 0.95, 1]}>
        <sphereGeometry args={[0.34, 32, 24]} />
        <Shell color="#f3ece0" />
      </mesh>
      <mesh position={[0.22, 1.47, 0]}>
        <boxGeometry args={[0.2, 0.16, 0.42]} />
        <Glow color={accent} intensity={2} />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.18, 16]} />
        <Dark />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <capsuleGeometry args={[0.36, 0.5, 12, 24]} />
        <Shell color="#f3ece0" />
      </mesh>
      <mesh position={[0.36, 0.6, 0]}>
        <sphereGeometry args={[0.11, 20, 16]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[0.5, 0.2, 0.6]} />
        <Dark />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[0, 0.95, s * 0.52]}>
            <sphereGeometry args={[0.15, 20, 16]} />
            <Dark />
          </mesh>
          <mesh position={[0, 0.45, s * 0.6]}>
            <capsuleGeometry args={[0.085, 0.85, 8, 16]} />
            <Shell color="#f3ece0" />
          </mesh>
          <mesh position={[0.02, -0.15, s * 0.62]}>
            <sphereGeometry args={[0.12, 16, 16]} />
            <Dark />
          </mesh>
          <mesh position={[0, -1.0, s * 0.2]}>
            <capsuleGeometry args={[0.11, 1.0, 8, 16]} />
            <Shell color="#f3ece0" />
          </mesh>
          <mesh position={[0.1, -1.68, s * 0.2]}>
            <boxGeometry args={[0.5, 0.12, 0.26]} />
            <Dark />
          </mesh>
          <mesh position={[0, -0.5, s * 0.2]}>
            <sphereGeometry args={[0.13, 16, 16]} />
            <Glow color={accent} intensity={1.6} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
function Arm({ accent }) {
  return (
    <group>
      <mesh position={[0, -1.4, 0]}>
        <cylinderGeometry args={[0.7, 0.8, 0.25, 40]} />
        <Dark />
      </mesh>
      <mesh position={[0, -1.05, 0]}>
        <cylinderGeometry args={[0.38, 0.42, 0.5, 32]} />
        <Shell />
      </mesh>
      <mesh position={[0, -0.7, 0]}>
        <sphereGeometry args={[0.32, 28, 20]} />
        <Shell color="#a8c6c4" />
      </mesh>
      <mesh position={[0, -0.7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.34, 0.03, 12, 40]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[-0.3, 0.05, 0]} rotation={[0, 0, 0.45]}>
        <capsuleGeometry args={[0.18, 1.1, 10, 20]} />
        <Shell />
      </mesh>
      <mesh position={[-0.62, 0.78, 0]}>
        <sphereGeometry args={[0.26, 24, 18]} />
        <Shell color="#a8c6c4" />
      </mesh>
      <mesh position={[-0.62, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.03, 12, 40]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[-0.08, 1.15, 0]} rotation={[0, 0, -1.0]}>
        <capsuleGeometry args={[0.14, 0.9, 10, 20]} />
        <Shell />
      </mesh>
      <mesh position={[0.46, 1.5, 0]}>
        <sphereGeometry args={[0.18, 20, 16]} />
        <Shell color="#a8c6c4" />
      </mesh>
      <mesh position={[0.62, 1.42, 0]}>
        <boxGeometry args={[0.12, 0.3, 0.34]} />
        <Dark />
      </mesh>
      {[0.12, -0.12].map((z) => (
        <mesh key={z} position={[0.78, 1.34, z]}>
          <boxGeometry args={[0.22, 0.06, 0.05]} />
          <Glow color={accent} />
        </mesh>
      ))}
    </group>
  )
}
function Satellite({ accent }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.9, 0.9, 1.1]} />
        <Shell color="#c8a96a" />
      </mesh>
      <mesh position={[0.46, 0, 0]}>
        <boxGeometry args={[0.02, 0.6, 0.8]} />
        <Glass />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[0, 0, s * 0.9]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
            <Shell />
          </mesh>
          <mesh position={[0, 0, s * 1.95]}>
            <boxGeometry args={[1.1, 0.04, 1.5]} />
            <meshStandardMaterial
              color="#0d3b46"
              metalness={0.9}
              roughness={0.2}
              emissive={accent}
              emissiveIntensity={0.25}
            />
          </mesh>
          {[-0.36, 0, 0.36].map((x) => (
            <mesh key={x} position={[x, 0.03, s * 1.95]}>
              <boxGeometry args={[0.02, 0.01, 1.5]} />
              <Glow color={accent} intensity={1} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.75, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.45, 0.35, 32, 1, true]} />
        <meshStandardMaterial color="#e4ecff" metalness={0.8} roughness={0.3} side={DoubleSide} />
      </mesh>
      <mesh position={[0, 1.0, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <Glow color={accent} />
      </mesh>
      <mesh position={[0.75, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.25, 0.3, 0.6, 24]} />
        <Dark />
      </mesh>
      <mesh position={[1.06, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.2, 0.02, 24]} />
        <Glow color={accent} />
      </mesh>
    </group>
  )
}
function Capsule({ accent, slug }) {
  const lander = slug === 'helios-lander'
  return (
    <group>
      <mesh>
        <capsuleGeometry args={[0.55, 1.4, 16, 32]} />
        <meshPhysicalMaterial
          color={lander ? '#dfd3bd' : '#07262e'}
          metalness={lander ? 0.8 : 0.2}
          roughness={lander ? 0.3 : 0.05}
          transparent={!lander}
          opacity={lander ? 1 : 0.6}
          envMapIntensity={1.5}
        />
      </mesh>
      {lander ? (
        <>
          <mesh position={[0.5, 0.35, 0]}>
            <sphereGeometry args={[0.26, 20, 16]} />
            <Glass />
          </mesh>
          <mesh position={[0, -0.85, 0]}>
            <cylinderGeometry args={[0.35, 0.5, 0.35, 32]} />
            <Dark />
          </mesh>
          <mesh position={[0, -1.1, 0]}>
            <cylinderGeometry args={[0.2, 0.3, 0.2, 24]} />
            <Glow color={accent} />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2 + Math.PI / 4
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.7, -0.95, Math.sin(a) * 0.7]}
                rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]}
              >
                <cylinderGeometry args={[0.04, 0.04, 0.8, 8]} />
                <Shell />
              </mesh>
            )
          })}
        </>
      ) : (
        <>
          <mesh position={[0, -0.15, 0]}>
            <capsuleGeometry args={[0.4, 0.95, 16, 32]} />
            <Glow color={accent} intensity={1.2} />
          </mesh>
          {[0.55, -0.35].map((y) => (
            <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.57, 0.03, 12, 48]} />
              <Shell />
            </mesh>
          ))}
        </>
      )}
    </group>
  )
}
function Orb({ accent }) {
  const rings = useRef(null)
  useFrame((_, dt) => {
    const g = rings.current
    if (!g) return
    g.children[0].rotation.x += dt * 0.6
    g.children[1].rotation.y += dt * 0.45
    g.children[2].rotation.z += dt * 0.3
  })
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.7, 48, 32]} />
        <meshPhysicalMaterial
          color="#07262e"
          metalness={0.3}
          roughness={0.05}
          transparent
          opacity={0.55}
          envMapIntensity={1.6}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.28, 32, 24]} />
        <Glow color={accent} intensity={3} />
      </mesh>
      <group ref={rings}>
        <mesh rotation={[0.3, 0, 0]}>
          <torusGeometry args={[1.2, 0.035, 12, 96]} />
          <Glow color={accent} intensity={1.8} />
        </mesh>
        <mesh rotation={[0, 0, 1.2]}>
          <torusGeometry args={[1.0, 0.04, 12, 96]} />
          <Shell />
        </mesh>
        <mesh rotation={[1.1, 0.5, 0]}>
          <torusGeometry args={[0.85, 0.03, 12, 96]} />
          <Shell color="#a8c6c4" />
        </mesh>
      </group>
    </group>
  )
}

/* ───────── registry ───────── */
const MODELS = {
  aircar: AirCar,
  maglev: Maglev,
  hoverbike: HoverBike,
  house: House,
  turbine: Turbine,
  halo: Halo,
  exo: Exo,
  robot: Robot,
  arm: Arm,
  satellite: Satellite,
  capsule: Capsule,
  orb: Orb,
}
export function ProceduralModel({ kind, accent, slug }) {
  const Model = MODELS[kind]
  return <Model accent={accent} slug={slug} />
}
