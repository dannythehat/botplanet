// Owner-supplied US affiliate URLs, 2026-11-30. Preserve the original short URL.
export const ownerAmazonLinks: Readonly<Record<string,string>> = {
  "prod-polaris-freedom": "https://link.amazon/B0cIBkRbc",
  "prod-betta-se-plus": "https://link.amazon/B090D3Hlc",
  "prod-beatbot-aquasense-2-ultra": "https://link.amazon/B0hfV6E2Z",
  "prod-aiper-scuba-x1": "https://link.amazon/B0cYSbkQN",
  "prod-dolphin-e10": "https://link.amazon/B0eFonPqo",
  "prod-aiper-seagull-se": "https://link.amazon/B07F9A5zc",
  "prod-dolphin-proteus-dx4-plus": "https://link.amazon/B04z3GB2u",
  "prod-aiper-scuba-v3-ai-vision": "https://link.amazon/B0dr15b76",
  "prod-wybot-c1": "https://link.amazon/B06Rt25Sf",
  "prod-hobot-2s": "https://link.amazon/B0doosk4I",
  "prod-moflin": "https://link.amazon/B0jajrIkA",
  "prod-enabot-ebo-air-2": "https://link.amazon/B04c3NYZw",
  "prod-enabot-ebo-se": "https://link.amazon/B0d6zvLtY",
  "prod-enabot-rola-petpal": "https://link.amazon/B0aJgtBBT",
  "prod-joy-for-all-companion-pets": "https://link.amazon/B04Dm6zk2",
  "prod-vector-2": "https://link.amazon/B05RGZbjE",
  "prod-dolphin-nautilus-cc-plus": "https://link.amazon/A0cZfotRj",
  "prod-dolphin-premier": "https://link.amazon/B0gKectkE"
};
export const unavailableAmazonProducts: ReadonlySet<string> = new Set([
  "prod-cop-rose-x5s",
  "prod-miko-3",
  "prod-ropet",
  "prod-loona",
  "prod-eilik"
]);
