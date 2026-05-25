import { LogoScene } from "./components/logo-scene";

// global navbar/footer that the root layout renders.
export default function Home() {
  return (
    <div className="fixed inset-0 z-50">
      <LogoScene />
    </div>
  );
}
