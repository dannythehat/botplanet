import { describe, expect, it } from "vitest";
import { visitorKind } from "@botplanet/shared";

const human = {
  method: "GET",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1",
  acceptLanguage: "en-US,en;q=0.9",
  secFetchMode: "navigate",
  asOrganization: "Comcast Cable",
  sourcePage: "/robots/robot-dogs/",
};

describe("visitorKind", () => {
  it("counts a browser arriving from one of our pages as a person", () => {
    expect(visitorKind(human)).toBe("person");
  });
  it("labels crawlers, scripts, prefetches and datacentres as bots", () => {
    expect(visitorKind({ ...human, userAgent: "Mozilla/5.0 (compatible; Googlebot/2.1)" })).toBe("bot");
    expect(visitorKind({ ...human, userAgent: "curl/8.5.0" })).toBe("bot");
    expect(visitorKind({ ...human, purpose: "prefetch" })).toBe("bot");
    expect(visitorKind({ ...human, asOrganization: "Amazon Technologies" })).toBe("bot");
    expect(visitorKind({ ...human, acceptLanguage: null })).toBe("bot");
    expect(visitorKind({ ...human, method: "HEAD" })).toBe("bot");
  });
  it("does not claim a person without a page to tie the click to", () => {
    expect(visitorKind({ ...human, sourcePage: null })).toBe("unconfirmed");
    expect(visitorKind({ ...human, sourcePage: "/" })).toBe("unconfirmed");
    expect(visitorKind({ ...human, secFetchMode: null })).toBe("unconfirmed");
  });
});
