import React from 'react';
import { Canvas } from '@react-three/fiber';
import { ScrollProvider, useScroll } from './context/ScrollContext';
import './index.css';

const Scene = () => {
  const { scrollProgress, zone, zoneProgress } = useScroll();
  
  return (
    <>
      <ambientLight intensity={1.5} />
      <pointLight position={[10, 10, 10]} intensity={2} />
      
      {/* Cube that rotates based on scroll progress */}
      <mesh 
        rotation={[scrollProgress * Math.PI * 4, scrollProgress * Math.PI * 2, 0]}
        position={[0, 0, 0]}
      >
        <boxGeometry args={[3, 3, 3]} />
        <meshStandardMaterial 
          color={`hsl(${scrollProgress * 360}, 70%, 50%)`} 
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>
    </>
  );
};

const UIOverlay = () => {
  const { scrollProgress, zone, zoneProgress } = useScroll();
  
  return (
    <div className="scroll-content">
      <div style={{ 
        background: 'rgba(0,0,0,0.5)', 
        backdropFilter: 'blur(10px)',
        padding: '2rem',
        borderRadius: '1rem',
        border: '1px solid rgba(255,255,255,0.1)',
        width: 'fit-content'
      }}>
        <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 800 }}>NRVERSE</h1>
        <p style={{ opacity: 0.6 }}>EXPERIMENTAL PORTFOLIO v1.0</p>
        
        <div style={{ marginTop: '2rem' }}>
          <div style={{ display: 'flex', gap: '2rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', display: 'block' }}>PROGRESS</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{(scrollProgress * 100).toFixed(1)}%</span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', display: 'block' }}>ZONE</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{zone}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', display: 'block' }}>ZONE PROGRESS</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{(zoneProgress * 100).toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <ScrollProvider>
      <div className="canvas-container">
        <Canvas
          camera={{ position: [0, 2, 10], fov: 45 }}
          shadows
          dpr={[1, 2]}
        >
          <Scene />
        </Canvas>
      </div>
      
      <main className="scroll-container">
        <UIOverlay />
      </main>
    </ScrollProvider>
  );
}

export default App;
