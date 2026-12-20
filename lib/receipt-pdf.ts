import "server-only";
import puppeteer from "puppeteer-core";

// Stripe has no API that returns a receipt as a PDF, only `receipt_url`: Stripe's own
// hosted receipt page for the charge. We open that page in a headless browser and print
// it to PDF, the same document the owner saved by hand for the first order. Nothing in it
// is recreated by us.
//
// On Vercel the browser comes from @sparticuz/chromium; locally it uses the installed
// Chrome (override with CHROME_PATH).
async function executablePath(): Promise<string> {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (process.env.VERCEL) {
    const chromium = (await import("@sparticuz/chromium")).default;
    return chromium.executablePath();
  }
  if (process.platform === "win32") return "C:/Program Files/Google/Chrome/Application/chrome.exe";
  if (process.platform === "darwin") return "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  return "/usr/bin/google-chrome";
}

async function launchArgs(): Promise<string[]> {
  if (!process.env.VERCEL) return [];
  const chromium = (await import("@sparticuz/chromium")).default;
  return chromium.args;
}

export async function receiptPdf(receiptUrl: string): Promise<Buffer> {
  const browser = await puppeteer.launch({
    executablePath: await executablePath(),
    args: await launchArgs(),
    headless: true,
  });
  try {
    const page = await browser.newPage();
    const response = await page.goto(receiptUrl, { waitUntil: "networkidle0", timeout: 30_000 });
    if (!response?.ok()) throw new Error(`Stripe receipt page returned ${response?.status()}`);
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}
