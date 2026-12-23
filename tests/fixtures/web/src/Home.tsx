import { motion } from "framer-motion"; // shadow-lg 🚀
/* bg-gradient-to-r in a comment */
export function Home({ items }) {
  return (
    <main className="bg-gradient-to-r from-purple-500 to-blue-500">
      <div className="absolute rounded-full blur-3xl animate-pulse" />
      <h1 style={{ fontSize: 42 }}>🚀 Don't wait</h1>
      <button className="shadow-lg shadow-purple-500/50 rounded-[18px] p-[15px]">Go</button>
      {items.map((item) => (
        <Card key={item.id} className="border-l-4 backdrop-blur">{item.name}</Card>
      ))}
      <Line stroke="#8884d8" />
      <Tile>Plain</Tile>
      <CardIcon />
    </main>
  );
}
console.log("🚀");
const css = `.a { gap: 7px; } /* 🚀 box-shadow: 0 0 9px red */`;
