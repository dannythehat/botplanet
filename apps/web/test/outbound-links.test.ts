import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AFFILIATE_REL, auditOutboundSource, classifyHref, outboundAttrs } from "../src/lib/outbound";

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (name === "node_modules" || name === "dist") continue;
      walk(path, out);
    } else if (/\.(astro|html|js)$/.test(name)) out.push(path);
  }
  return out;
}

describe("outbound link hygiene", () => {
  it("fails when an external or /go/ link omits target or rel", () => {
    const files = [...walk("apps/web/src"), ...walk("apps/web/public")];
    const violations = files.flatMap((file) => auditOutboundSource(readFileSync(file, "utf8"), file));
    expect(violations).toEqual([]);
  });

  it("opens affiliate clicks in a new tab and leaves internal links alone", () => {
    expect(outboundAttrs("/robots/companion-robots/loona/")).toEqual({});
    expect(outboundAttrs("#ruko")).toEqual({});
    expect(outboundAttrs("mailto:hello@botplanet.io")).toEqual({});
    expect(outboundAttrs("/go/pool-wybot-c1-amazon")).toEqual({ target: "_blank", rel: AFFILIATE_REL });
    expect(outboundAttrs("https://www.amazon.com/dp/B0GYWJMNWK")).toEqual({
      target: "_blank",
      rel: AFFILIATE_REL,
    });
    expect(outboundAttrs("https://link.amazon/B06Rt25Sf")).toEqual({ target: "_blank", rel: AFFILIATE_REL });
    expect(outboundAttrs("https://www.unitree.com/go2/")).toEqual({
      target: "_blank",
      rel: "nofollow noopener",
    });
    expect(classifyHref("https://botplanet.io/guides/")).toBe("internal");
    expect(classifyHref("https://botplanet.io/go/code-sphero-bolt-amazon")).toBe("affiliate");
  });

  it("declares the published icon on every document head", () => {
    const heads = [...walk("apps/web/src")].filter((file) => file.endsWith(".astro"));
    const missing = heads.filter((file) => {
      const source = readFileSync(file, "utf8");
      if (!/<head[\s>]/i.test(source)) return false;
      return !source.includes('rel="icon"');
    });
    expect(missing).toEqual([]);
    expect(readFileSync("apps/web/src/layouts/Base.astro", "utf8")).toContain('href="/logo/favicon-128.png"');
  });
});
