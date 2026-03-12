import Canvas from "./components/Canvas";

export default function App() {
  return (
    <main className="app">
      <header className="app-header">
        <h1>Architecture Playground</h1>
        <p>Drag components to the canvas, move nodes, and connect valid flows.</p>
      </header>
      <Canvas />
    </main>
  );
}