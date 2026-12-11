import { DewSegmented } from "@trollbot38/dewui";
import { useEffect, useState } from "react";

import { Docs } from "./Docs";
import { Playground } from "./Playground";

type View = "play" | "docs";

const viewOf = (hash: string): View => (hash.startsWith("#/docs") ? "docs" : "play");

/** The site: the playground, where every component can be tried, and the docs. The address keeps the view. */
export function App() {
  const [view, setView] = useState<View>(() => viewOf(location.hash));
  useEffect(() => {
    const sync = () => setView(viewOf(location.hash));
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);
  const nav = (
    <nav className="site-nav">
      <DewSegmented
        label="Section"
        variant="flat"
        value={view}
        onChange={(v) => {
          location.hash = v === "docs" ? "#/docs" : "#/";
          scrollTo(0, 0);
        }}
        options={[
          { value: "play", label: "Play" },
          { value: "docs", label: "Docs" },
        ]}
      />
      <a className="site-link" href="https://github.com/trollbot38/dewui">
        GitHub
      </a>
    </nav>
  );
  return view === "docs" ? <Docs nav={nav} /> : <Playground nav={nav} />;
}
