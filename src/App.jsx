import { useState } from "react";
import Game from "./game/Game";

export default function App(){
  const [running,setRunning]=useState(false);
  const [best,setBest]=useState(0);

  return (
    <>
      <div className="ui">
        Best: {best}
      </div>

      <Game
        running={running}
        onGameOver={(score)=>{
          setRunning(false);
          setBest(b=>Math.max(b,score));
          alert("Game Over! Score: "+score);
        }}
      />

      {!running && (
        <div className="center">
          <div className="card">
            <h2>R3D Dodge</h2>
            <p>Swipe left / right or tap screen</p>
            <button className="btn" onClick={()=>setRunning(true)}>START</button>
          </div>
        </div>
      )}
    </>
  );
}
