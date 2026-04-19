import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const bodyMaterial = new THREE.MeshStandardMaterial({
  color: '#0d0d1a',
  roughness: 0.3,
  metalness: 0.8,
});

const jointMaterial = new THREE.MeshStandardMaterial({
  color: '#00f5ff',
  emissive: '#00f5ff',
  emissiveIntensity: 0.4,
  roughness: 0.2,
  metalness: 0.5,
});

const visorShaderMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#00f5ff') },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    void main() {
      float pulse = sin(uTime * 3.0) * 0.5 + 0.5;
      float glow = smoothstep(0.0, 0.3, vUv.y) * smoothstep(1.0, 0.7, vUv.y);
      glow *= smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x);
      float scanline = sin(vUv.y * 20.0 + uTime * 5.0) * 0.1 + 0.9;
      vec3 finalColor = uColor * (0.8 + pulse * 0.4) * scanline;
      float alpha = glow * (0.7 + pulse * 0.3);
      gl_FragColor = vec4(finalColor, alpha);
    }
  `,
  transparent: true,
  side: THREE.DoubleSide,
});

const circuitShaderMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color('#00f5ff') },
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec2 vUv;
    varying vec3 vPosition;
    
    float circuitLine(vec2 uv, float offset) {
      float lineX = step(abs(uv.x - offset), 0.008);
      float lineY = step(abs(uv.y - mod(offset + 0.5, 1.0)), 0.008);
      float dash = step(0.5, fract(uv.y * 10.0 + uTime * 0.5));
      return (lineX + lineY) * dash;
    }
    
    void main() {
      vec2 uv = vUv;
      
      float circuit = 0.0;
      circuit += circuitLine(uv, 0.1) * step(uv.y, 0.5);
      circuit += circuitLine(uv, 0.3) * step(0.5, uv.y);
      circuit += circuitLine(uv, 0.5);
      circuit += circuitLine(uv, 0.7);
      
      float pulse = sin(uTime * 2.0) * 0.5 + 0.5;
      float glow = circuit * (0.5 + pulse * 0.5);
      
      vec3 baseColor = vec3(0.05, 0.05, 0.1);
      vec3 lineColor = uColor * glow * 2.0;
      vec3 finalColor = baseColor + lineColor;
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `,
});

function createTaperedBox(width, height, depth, topScale) {
  const geometry = new THREE.BoxGeometry(width, height, depth, 2, 2, 2);
  const posAttr = geometry.attributes.position;
  
  for (let i = 0; i < posAttr.count; i++) {
    const y = posAttr.getY(i);
    if (y > 0) {
      const scale = topScale;
      posAttr.setX(i, posAttr.getX(i) * scale);
      posAttr.setZ(i, posAttr.getZ(i) * scale);
    }
  }
  
  geometry.computeVertexNormals();
  return geometry;
}

export default function DevCharacter() {
  const groupRef = useRef();
  const visorRef = useRef();
  const circuitRef = useRef();
  
  const headGeometry = useMemo(() => {
    const geo = new THREE.BoxGeometry(0.8, 0.9, 0.8, 4, 4, 4);
    const posAttr = geo.attributes.position;
    const vertex = new THREE.Vector3();
    
    for (let i = 0; i < posAttr.count; i++) {
      vertex.fromBufferAttribute(posAttr, i);
      const len = vertex.length();
      if (len > 0) {
        const factor = 0.92 + 0.08 * (1 - Math.abs(vertex.y) / (0.45));
        vertex.normalize().multiplyScalar(factor * 0.5);
        posAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);
      }
    }
    
    geo.computeVertexNormals();
    return geo;
  }, []);
  
  const torsoGeometry = useMemo(() => {
    return createTaperedBox(1.1, 1.4, 0.6, 0.85);
  }, []);
  
  const leftUpperArmRef = useRef();
  const rightUpperArmRef = useRef();
  const leftLowerArmRef = useRef();
  const rightLowerArmRef = useRef();
  const leftHandRef = useRef();
  const rightHandRef = useRef();
  const leftUpperLegRef = useRef();
  const rightUpperLegRef = useRef();
  const leftLowerLegRef = useRef();
  const rightLowerLegRef = useRef();
  const leftFootRef = useRef();
  const rightFootRef = useRef();
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    if (visorRef.current) {
      visorRef.current.material.uniforms.uTime.value = time;
    }
    
    if (circuitRef.current) {
      circuitRef.current.material.uniforms.uTime.value = time;
    }
  });
  
  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Head */}
      <mesh geometry={headGeometry} material={bodyMaterial} position={[0, 3.6, 0]} />
      
      {/* Visor */}
      <mesh ref={visorRef} position={[0, 3.55, 0.401]}>
        <planeGeometry args={[0.7, 0.25]} />
        <primitive object={visorShaderMaterial} attach="material" />
      </mesh>
      
      {/* Neck */}
      <mesh position={[0, 3.1, 0]}>
        <cylinderGeometry args={[0.18, 0.22, 0.3, 16]} />
        <primitive object={bodyMaterial} attach="material" />
      </mesh>
      
      {/* Neck Joint */}
      <mesh position={[0, 2.95, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <primitive object={jointMaterial} attach="material" />
      </mesh>
      
      {/* Torso */}
      <mesh ref={circuitRef} geometry={torsoGeometry} position={[0, 2.2, 0]}>
        <primitive object={circuitShaderMaterial} attach="material" />
      </mesh>
      
      {/* Left Shoulder Joint */}
      <mesh position={[-0.65, 2.85, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <primitive object={jointMaterial} attach="material" />
      </mesh>
      
      {/* Right Shoulder Joint */}
      <mesh position={[0.65, 2.85, 0]}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <primitive object={jointMaterial} attach="material" />
      </mesh>
      
      {/* Left Upper Arm */}
      <group ref={leftUpperArmRef} position={[-0.65, 2.55, 0]} rotation={[0, 0, 0.15]}>
        <mesh>
          <capsuleGeometry args={[0.18, 0.6, 8, 16]} />
          <primitive object={bodyMaterial} attach="material" />
        </mesh>
        
        {/* Left Elbow Joint */}
        <mesh position={[0, -0.38, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        
        {/* Left Lower Arm */}
        <group ref={leftLowerArmRef} position={[0, -0.7, 0]}>
          <mesh>
            <capsuleGeometry args={[0.15, 0.55, 8, 16]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
          
          {/* Left Hand */}
          <mesh ref={leftHandRef} position={[0, -0.42, 0]}>
            <boxGeometry args={[0.25, 0.3, 0.18]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
        </group>
      </group>
      
      {/* Right Upper Arm */}
      <group ref={rightUpperArmRef} position={[0.65, 2.55, 0]} rotation={[0, 0, -0.15]}>
        <mesh>
          <capsuleGeometry args={[0.18, 0.6, 8, 16]} />
          <primitive object={bodyMaterial} attach="material" />
        </mesh>
        
        {/* Right Elbow Joint */}
        <mesh position={[0, -0.38, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        
        {/* Right Lower Arm */}
        <group ref={rightLowerArmRef} position={[0, -0.7, 0]}>
          <mesh>
            <capsuleGeometry args={[0.15, 0.55, 8, 16]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
          
          {/* Right Hand */}
          <mesh ref={rightHandRef} position={[0, -0.42, 0]}>
            <boxGeometry args={[0.25, 0.3, 0.18]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
        </group>
      </group>
      
      {/* Left Hip Joint */}
      <mesh position={[-0.3, 1.45, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <primitive object={jointMaterial} attach="material" />
      </mesh>
      
      {/* Right Hip Joint */}
      <mesh position={[0.3, 1.45, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <primitive object={jointMaterial} attach="material" />
      </mesh>
      
      {/* Left Upper Leg */}
      <group ref={leftUpperLegRef} position={[-0.3, 1.0, 0]}>
        <mesh>
          <capsuleGeometry args={[0.22, 0.7, 8, 16]} />
          <primitive object={bodyMaterial} attach="material" />
        </mesh>
        
        {/* Left Knee Joint */}
        <mesh position={[0, -0.45, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        
        {/* Left Lower Leg */}
        <group ref={leftLowerLegRef} position={[0, -0.85, 0]}>
          <mesh>
            <capsuleGeometry args={[0.18, 0.65, 8, 16]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
          
          {/* Left Foot */}
          <mesh ref={leftFootRef} position={[0, -0.42, 0.1]}>
            <boxGeometry args={[0.3, 0.18, 0.45]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
        </group>
      </group>
      
      {/* Right Upper Leg */}
      <group ref={rightUpperLegRef} position={[0.3, 1.0, 0]}>
        <mesh>
          <capsuleGeometry args={[0.22, 0.7, 8, 16]} />
          <primitive object={bodyMaterial} attach="material" />
        </mesh>
        
        {/* Right Knee Joint */}
        <mesh position={[0, -0.45, 0]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <primitive object={jointMaterial} attach="material" />
        </mesh>
        
        {/* Right Lower Leg */}
        <group ref={rightLowerLegRef} position={[0, -0.85, 0]}>
          <mesh>
            <capsuleGeometry args={[0.18, 0.65, 8, 16]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
          
          {/* Right Foot */}
          <mesh ref={rightFootRef} position={[0, -0.42, 0.1]}>
            <boxGeometry args={[0.3, 0.18, 0.45]} />
            <primitive object={bodyMaterial} attach="material" />
          </mesh>
        </group>
      </group>
    </group>
  );
}