import React from "react";
import ThreeCanvas from "./components/ThreeCanvas";
const App = () => {
  return (
    <div className="overflow-x-hidden">
        <ThreeCanvas />
          <div className="landing relative ">
            <img src="./images\logo.png" alt="Logo" />
          </div>
    </div>
  );
};

export default App;
