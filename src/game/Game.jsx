import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function Player({ x }){
  const ref=useRef();
  useFrame(()=>{
    if(ref.current) ref.current.position.x += (x-ref.current.position.x)*0.2;
  });
  return (
    <mesh ref={ref} position={[0,0.5,2]}>
      <boxGeometry args={[0.8,0.8,0.8]} />
      <meshStandardMaterial color="#facc15" />
    </mesh>
  );
}

function Obstacle({ pos }){
  return (
    <mesh position={pos}>
      <boxGeometry args={[0.8,0.8,0.8]} />
      <meshStandardMaterial color="#ef4444" />
    </mesh>
  );
}

function Scene({ running, onGameOver }){
  const playerX=useRef(0);
  const [obs,setObs]=useState([]);
  const [score,setScore]=useState(0);
  const timer=useRef(0);

  useEffect(()=>{
    if(!running){
      setObs([]);
      setScore(0);
      playerX.current=0;
    }
  },[running]);

  useEffect(()=>{
    let sx=null;
    const start=e=>sx=(e.touches?e.touches[0].clientX:e.clientX);
    const end=e=>{
      if(sx==null)return;
      const ex=(e.changedTouches?e.changedTouches[0].clientX:e.clientX);
      if(Math.abs(ex-sx)>30){
        playerX.current+=ex>sx?1.2:-1.2;
        playerX.current=Math.max(-1.2,Math.min(1.2,playerX.current));
      }
      sx=null;
    };
    window.addEventListener("touchstart",start);
    window.addEventListener("touchend",end);
    window.addEventListener("mousedown",start);
    window.addEventListener("mouseup",end);
    return ()=>{
      window.removeEventListener("touchstart",start);
      window.removeEventListener("touchend",end);
      window.removeEventListener("mousedown",start);
      window.removeEventListener("mouseup",end);
    };
  },[]);

  useFrame((_,dt)=>{
    if(!running) return;
    timer.current+=dt;
    setScore(s=>s+1);

    if(timer.current>1){
      timer.current=0;
      const lane=Math.random()>0.5?1.2:-1.2;
      setObs(o=>[...o,{id:Date.now()+Math.random(),pos:new THREE.Vector3(lane,0.5,-8)}]);
    }

    setObs(o=>{
      const next=o.map(a=>{
        a.pos.z+=dt*6;
        return a;
      }).filter(a=>a.pos.z<3);

      for(const a of next){
        if(Math.abs(a.pos.z-2)<0.6 && Math.abs(a.pos.x-playerX.current)<0.7){
          onGameOver(score);
          return [];
        }
      }
      return next;
    });
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[5,5,5]} />
      <mesh rotation={[-Math.PI/2,0,0]}>
        <planeGeometry args={[10,50]} />
        <meshStandardMaterial color="#020617" />
      </mesh>

      <Player x={playerX.current} />
      {obs.map(o=><Obstacle key={o.id} pos={[o.pos.x,o.pos.y,o.pos.z]} />)}
    </>
  );
}

export default function Game(props){
  return (
    <Canvas camera={{position:[0,4,6],fov:50}}>
      <Scene {...props} />
    </Canvas>
  );
}
