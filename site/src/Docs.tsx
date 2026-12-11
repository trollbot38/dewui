import { DewBadge, DewContent, DewRoot } from "dewui";
import { type ReactNode, useState } from "react";

import registry from "../../docs/components.json";
import principles from "../../PRINCIPLES.md?raw";

type Prop = { name: string; type: string; default?: string; required?: boolean; description: string };
type Component = { name: string; kind: string; summary: string; props: Prop[]; example: string };

const components = registry.components as Component[];
const kinds = registry.kinds as Record<string, string>;

/** Inline markdown: `code`, **bold** and [links](url). */
function inline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    if (part.startsWith("`")) return <code key={i}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <b key={i}>{part.slice(2, -2)}</b>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <span key={i}>{link[1]}</span>;
    return part;
  });
}

/** The few shapes PRINCIPLES.md uses: headings, paragraphs and numbered rules. */
function Markdown({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .map((block) => block.trim())
        .filter(Boolean)
        .map((block, i) => {
          if (block.startsWith("# ")) return null;
          if (block.startsWith("## ")) return <h3 key={i}>{block.slice(3)}</h3>;
          if (/^\d+\. /.test(block))
            return (
              <ol key={i} className="docs-rules" start={parseInt(block, 10)}>
                {block.split(/\n(?=\d+\. )/).map((item, j) => (
                  <li key={j}>{inline(item.replace(/^\d+\. /, ""))}</li>
                ))}
              </ol>
            );
          return <p key={i}>{inline(block)}</p>;
        })}
    </>
  );
}

function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="docs-code">
      <pre>
        <code>{children}</code>
      </pre>
      <DewContent
        as="chip"
        className="docs-copy"
        onClick={() => {
          void navigator.clipboard?.writeText(children);
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        }}
      >
        {copied ? "Copied" : "Copy"}
      </DewContent>
    </div>
  );
}

/** The docs: how to start, the rules, and every component with its props and an example. */
export function Docs({ nav }: { nav: ReactNode }) {
  return (
    <DewRoot className="lab docs">
      <div className="lab-inner docs-inner">
        {nav}
        <h1>Docs</h1>
        <p className="lab-note">
          Dew is a design language where everything you touch bends like liquid. It is one React package and one
          stylesheet.
        </p>

        <h2>Start</h2>
        <Code>npm install https://github.com/trollbot38/dewui/releases/latest/download/dewui.tgz</Code>
        <Code>{`import { DewRoot, DewButton } from "dewui";
import "dewui/dew.css";

export function App() {
  return (
    <DewRoot accent="#2f7cf6" theme="auto">
      <DewButton tone="accent">Save</DewButton>
    </DewRoot>
  );
}`}</Code>
        <p className="lab-note">
          <code>accent</code> is your app's main colour. Dew works every gradient out from it.
        </p>

        <h2>For agents</h2>
        <p className="lab-note">
          The repo is written to be read by an AI agent first. Point yours at one of these.
        </p>
        <ul className="docs-links">
          <li>
            <a href="llms.txt">llms.txt</a>: the short map
          </li>
          <li>
            <a href="llms-full.txt">llms-full.txt</a>: the guide, the principles and every component in one file
          </li>
          <li>
            <a href="components.json">components.json</a>: every component and prop, for programs
          </li>
          <li>
            <a href="https://github.com/trollbot38/dewui/blob/main/AGENTS.md">AGENTS.md</a>: how to use Dew, how to
            add a component, and the check that proves it bends
          </li>
        </ul>

        <h2>Principles</h2>
        <div className="docs-prose">
          <Markdown text={principles} />
        </div>

        <h2>Components</h2>
        <nav className="docs-index">
          {components.map((c) => (
            <a key={c.name} href={`#/docs/${c.name}`} onClick={(e) => {
              e.preventDefault();
              document.getElementById(c.name)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}>
              {c.name}
            </a>
          ))}
        </nav>
        {Object.keys(kinds).map((kind) => (
          <section key={kind}>
            <h3 className="docs-kind">{kind}</h3>
            <p className="lab-note">{kinds[kind]}</p>
            {components
              .filter((c) => c.kind === kind)
              .map((c) => (
                <article key={c.name} id={c.name} className="docs-card">
                  <header>
                    <h4>{c.name}</h4>
                    <DewBadge>{c.kind}</DewBadge>
                  </header>
                  <p>{inline(c.summary)}</p>
                  {c.props.length ? (
                    <dl className="docs-props">
                      {c.props.map((p) => (
                        <div key={p.name}>
                          <dt>
                            <code>{p.name}</code>
                            {p.required ? <DewBadge tone="accent">required</DewBadge> : null}
                          </dt>
                          <dd>
                            <code className="docs-type">{p.type}</code>
                            {p.default ? <span className="docs-default"> default {p.default}</span> : null}
                            <span className="docs-what">{inline(p.description)}</span>
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  <Code>{c.example}</Code>
                </article>
              ))}
          </section>
        ))}
      </div>
    </DewRoot>
  );
}
