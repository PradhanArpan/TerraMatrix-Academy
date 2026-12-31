import katex from "katex";
import "katex/dist/katex.min.css";

/**
 * Renders text that may contain inline ($...$) or block ($$...$$) LaTeX expressions
 * safely via KaTeX without injecting arbitrary raw HTML outside KaTeX output.
 */
export function MathText({ text }: { text: string }) {
  if (!text) return null;

  // Split by $$...$$ (display) or $...$ (inline)
  const segments = text.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);

  return (
    <>
      {segments.map((part, idx) => {
        if (part.startsWith("$$") && part.endsWith("$$") && part.length > 4) {
          const expr = part.slice(2, -2).trim();
          const html = katex.renderToString(expr, { displayMode: true, throwOnError: false });
          return (
            <span
              key={idx}
              style={{ display: "block", margin: "8px 0" }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
          );
        }
        if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
          const expr = part.slice(1, -1).trim();
          const html = katex.renderToString(expr, { displayMode: false, throwOnError: false });
          return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
        }
        return <span key={idx}>{part}</span>;
      })}
    </>
  );
}
