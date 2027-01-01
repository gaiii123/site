const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
import fs from "node:fs";
import "./render-metal.mjs";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const uri = (file, mime) =>
  `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
const socialPage = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
await socialPage.setContent(
  `<style>@font-face{font-family:Inter;src:url('${uri("assets/inter-latin.woff2", "font/woff2")}')}*{box-sizing:border-box}body{margin:0;background:#080808;color:#f5f3ef;font-family:Inter,Arial}header{position:absolute;left:64px;top:48px;display:flex;align-items:center;gap:13px;font-size:29px;font-weight:600;letter-spacing:-1.5px}header img{width:36px;height:36px}h1{position:absolute;z-index:2;left:0;width:100%;text-align:center;top:120px;font-size:78px;font-weight:450;line-height:1;letter-spacing:-4.5px;margin:0}p{position:absolute;top:205px;left:0;width:100%;text-align:center;color:#b7b5b0;font-size:20px}.sculpture{position:absolute;width:940px;height:auto;left:130px;top:210px}.accent{position:absolute;left:64px;bottom:120px;width:54px;height:3px;background:#ff5c00}</style><header><img src="${uri("assets/zerofold-mark.svg", "image/svg+xml")}" alt="">zerofold</header><img class="sculpture" src="${uri("assets/sculpture.webp", "image/webp")}" alt=""><h1>Complex made simple.</h1><p>We build software, websites and mobile apps.</p>`,
);
await socialPage.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode()));
});
await socialPage.screenshot({ path: "assets/zerofold-social.png" });
await browser.close();
