import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const { lerp, PI } = Math;

export default function useCharacterAnimation(refs, animState, scrollVelocity) {
  const gestureProgress = { current: 0 };
  const targetGesture = { rightUpperArm: 0, rightLowerArm: 0, head: 0 };
  const currentGesture = { rightUpperArm: 0, rightLowerArm: 0, head: 0 };

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const speedMultiplier = 1 + Math.abs(scrollVelocity) * 2;
    
    const isWalking = animState === 'walk';
    const isIdle = animState === 'idle';
    const isGesturing = animState === 'gesture';
    const isSitting = animState === 'sit';
    
    const bodyGroup = refs;
    const {
      leftUpperArm,
      rightUpperArm,
      leftLowerArm,
      rightLowerArm,
      leftUpperLeg,
      rightUpperLeg,
      leftLowerLeg,
      rightLowerLeg,
      head,
      torso,
    } = refs;
    
    if (isWalking) {
      const tWalk = t * speedMultiplier;
      
      if (rightUpperLeg.current) {
        rightUpperLeg.current.rotation.x = Math.sin(tWalk) * 0.5;
      }
      if (leftUpperLeg.current) {
        leftUpperLeg.current.rotation.x = Math.sin(tWalk + PI) * 0.5;
      }
      if (rightLowerLeg.current) {
        rightLowerLeg.current.rotation.x = Math.max(0, Math.sin(tWalk + 0.3)) * 0.4;
      }
      if (leftLowerLeg.current) {
        leftLowerLeg.current.rotation.x = Math.max(0, Math.sin(tWalk + PI + 0.3)) * 0.4;
      }
      if (rightUpperArm.current) {
        rightUpperArm.current.rotation.x = Math.sin(tWalk + PI) * 0.35;
      }
      if (leftUpperArm.current) {
        leftUpperArm.current.rotation.x = Math.sin(tWalk) * 0.35;
      }
      if (torso.current) {
        torso.current.rotation.y = Math.sin(tWalk) * 0.05;
      }
      if (head.current) {
        head.current.rotation.y = Math.sin(tWalk * 0.5) * 0.08;
      }
      if (bodyGroup.current) {
        bodyGroup.current.position.y = Math.abs(Math.sin(tWalk)) * 0.06;
      }
    }
    
    if (isIdle) {
      const tIdle = t * 0.8;
      const tIdleHead = t * 0.4;
      const tIdleArm = t * 0.9;
      const tIdleBody = t * 1.2;
      
      if (torso.current) {
        torso.current.rotation.z = Math.sin(tIdle) * 0.02;
      }
      if (head.current) {
        head.current.rotation.y = Math.sin(tIdleHead) * 0.1;
      }
      if (leftUpperArm.current) {
        leftUpperArm.current.rotation.z = Math.sin(tIdleArm) * 0.05;
      }
      if (bodyGroup.current) {
        bodyGroup.current.position.y = Math.sin(tIdleBody) * 0.03;
      }
      
      if (leftUpperArm.current) {
        leftUpperArm.current.rotation.x = 0;
      }
      if (rightUpperArm.current) {
        rightUpperArm.current.rotation.x = 0;
      }
      if (leftLowerArm.current) {
        leftLowerArm.current.rotation.x = 0;
      }
      if (rightLowerArm.current) {
        rightLowerArm.current.rotation.x = 0;
      }
    }
    
    if (isGesturing) {
      gestureProgress.current = Math.min(gestureProgress.current + 0.016 * 2, 1);
      
      targetGesture.rightUpperArm = -0.8;
      targetGesture.rightLowerArm = -0.3;
      targetGesture.head = 0.15;
      
      currentGesture.rightUpperArm = lerp(currentGesture.rightUpperArm, targetGesture.rightUpperArm, 0.1);
      currentGesture.rightLowerArm = lerp(currentGesture.rightLowerArm, targetGesture.rightLowerArm, 0.1);
      currentGesture.head = lerp(currentGesture.head, targetGesture.head, 0.1);
      
      if (rightUpperArm.current) {
        rightUpperArm.current.rotation.x = currentGesture.rightUpperArm;
        rightUpperArm.current.rotation.z = -0.3;
      }
      if (rightLowerArm.current) {
        rightLowerArm.current.rotation.x = currentGesture.rightLowerArm;
      }
      if (head.current) {
        head.current.rotation.y = currentGesture.head;
      }
      
      if (leftUpperArm.current) {
        leftUpperArm.current.rotation.x = 0;
      }
      if (leftLowerArm.current) {
        leftLowerArm.current.rotation.x = 0;
      }
      if (torso.current) {
        torso.current.rotation.y = 0;
        torso.current.rotation.z = 0;
      }
      if (bodyGroup.current) {
        bodyGroup.current.position.y = 0;
      }
    }
    
    if (isSitting) {
      gestureProgress.current = 0;
      
      currentGesture.rightUpperArm = 0;
      currentGesture.rightLowerArm = 0;
      currentGesture.head = 0;
      
      if (leftUpperLeg.current) {
        leftUpperLeg.current.rotation.x = -1.4;
      }
      if (rightUpperLeg.current) {
        rightUpperLeg.current.rotation.x = -1.4;
      }
      if (leftLowerLeg.current) {
        leftLowerLeg.current.rotation.x = 1.4;
      }
      if (rightLowerLeg.current) {
        rightLowerLeg.current.rotation.x = 1.4;
      }
      if (torso.current) {
        torso.current.rotation.x = 0.15;
        torso.current.rotation.y = 0;
        torso.current.rotation.z = 0;
      }
      if (head.current) {
        head.current.rotation.y = 0;
      }
      if (leftUpperArm.current) {
        leftUpperArm.current.rotation.x = 0;
        leftUpperArm.current.rotation.z = 0;
      }
      if (rightUpperArm.current) {
        rightUpperArm.current.rotation.x = 0;
        rightUpperArm.current.rotation.z = 0;
      }
      if (leftLowerArm.current) {
        leftLowerArm.current.rotation.x = 0;
      }
      if (rightLowerArm.current) {
        rightLowerArm.current.rotation.x = 0;
      }
      if (bodyGroup.current) {
        bodyGroup.current.position.y = 0;
      }
    }
    
    if (!isWalking && !isIdle && !isGesturing && !isSitting) {
      gestureProgress.current = 0;
      
      if (leftUpperLeg.current) {
        leftUpperLeg.current.rotation.x = lerp(leftUpperLeg.current.rotation.x, 0, 0.1);
      }
      if (rightUpperLeg.current) {
        rightUpperLeg.current.rotation.x = lerp(rightUpperLeg.current.rotation.x, 0, 0.1);
      }
      if (leftLowerLeg.current) {
        leftLowerLeg.current.rotation.x = lerp(leftLowerLeg.current.rotation.x, 0, 0.1);
      }
      if (rightLowerLeg.current) {
        rightLowerLeg.current.rotation.x = lerp(rightLowerLeg.current.rotation.x, 0, 0.1);
      }
      if (leftUpperArm.current) {
        leftUpperArm.current.rotation.x = lerp(leftUpperArm.current.rotation.x, 0, 0.1);
        leftUpperArm.current.rotation.z = lerp(leftUpperArm.current.rotation.z, 0, 0.1);
      }
      if (rightUpperArm.current) {
        rightUpperArm.current.rotation.x = lerp(rightUpperArm.current.rotation.x, 0, 0.1);
        rightUpperArm.current.rotation.z = lerp(rightUpperArm.current.rotation.z, 0, 0.1);
      }
      if (leftLowerArm.current) {
        leftLowerArm.current.rotation.x = lerp(leftLowerArm.current.rotation.x, 0, 0.1);
      }
      if (rightLowerArm.current) {
        rightLowerArm.current.rotation.x = lerp(rightLowerArm.current.rotation.x, 0, 0.1);
      }
      if (torso.current) {
        torso.current.rotation.x = lerp(torso.current.rotation.x, 0, 0.1);
        torso.current.rotation.y = lerp(torso.current.rotation.y, 0, 0.1);
        torso.current.rotation.z = lerp(torso.current.rotation.z, 0, 0.1);
      }
      if (head.current) {
        head.current.rotation.y = lerp(head.current.rotation.y, 0, 0.1);
      }
      if (bodyGroup.current) {
        bodyGroup.current.position.y = lerp(bodyGroup.current.position.y, 0, 0.1);
      }
    }
  });
}