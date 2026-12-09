import React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

export function renderMathText(str) {
  if (!str || typeof str !== "string") return str;
  if (!str.includes("$")) return str;
  const parts = str.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);
  return parts.map((part, i) => {
    if (part.startsWith("$$") && part.endsWith("$$")) {
      const html = katex.renderToString(part.slice(2, -2), { throwOnError: false, displayMode: true });
      return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
    }
    if (part.startsWith("$") && part.endsWith("$") && part.length > 2) {
      const html = katex.renderToString(part.slice(1, -1), { throwOnError: false, displayMode: false });
      return <span key={i} dangerouslySetInnerHTML={{ __html: html }} />;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function renderMarkdownText(text) {
  if (!text) return null;
  const cleaned = text.replace(/\\_/g, "_");
  const lines = cleaned.split("\n");
  const blocks = [];
  let textBuf = [];
  let tableBuf = [];

  const flushText = () => {
    if (textBuf.length > 0) {
      blocks.push({ type: "text", content: textBuf.join("\n") });
      textBuf = [];
    }
  };

  const flushTable = () => {
    if (tableBuf.length > 0) {
      blocks.push({ type: "table", lines: tableBuf });
      tableBuf = [];
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith("|")) {
      flushText();
      tableBuf.push(line.trim());
    } else {
      flushTable();
      textBuf.push(line);
    }
  }
  flushText();
  flushTable();

  return blocks.map((block, idx) => {
    if (block.type === "text") {
      return (
        <p key={idx} className="question-body" style={{ marginBottom: "0.5rem" }}>
          {renderMathText(block.content)}
        </p>
      );
    }
    const rows = block.lines
      .filter((l) => !/^\|[\s\-:|]+\|$/.test(l))
      .map((l) =>
        l
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim())
      );
    if (rows.length === 0) return null;
    const headers = rows[0];
    const body = rows.slice(1);
    return (
      <div key={idx} style={{ overflowX: "auto", margin: "0.6rem 0" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: "0.84rem",
            border: "1px solid #cbd5e1",
          }}
        >
          <thead>
            <tr style={{ background: "#f1f5f9" }}>
              {headers.map((h, i) => (
                <th
                  key={i}
                  style={{
                    border: "1px solid #cbd5e1",
                    padding: "0.4rem 0.55rem",
                    textAlign: "left",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, rIdx) => (
              <tr key={rIdx}>
                {headers.map((_, cIdx) => (
                  <td
                    key={cIdx}
                    style={{
                      border: "1px solid #cbd5e1",
                      padding: "0.35rem 0.55rem",
                    }}
                  >
                    {row[cIdx] || ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  });
}
