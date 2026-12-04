import React from "react";
import { ThemeProvider } from "./context/ThemeContext";
import Routings from "./PageRouting/Routings";

function App() {
  return (
    <ThemeProvider>
      <Routings />
    </ThemeProvider>
  );
}

export default App;
