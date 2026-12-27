// Opens each browser of the image with the workspace's Playwright, which refuses other revisions.
const playwright = require(require.resolve("@playwright/test", { paths: [process.cwd()] }));

(async () => {
  for (const name of ["chromium", "firefox", "webkit"]) {
    const browser = await playwright[name].launch();
    const page = await browser.newPage();
    await page.setContent("<title>ready</title>");
    if ((await page.title()) !== "ready") throw new Error(`${name} did not load a page`);
    console.log(`${name} ${browser.version()}`);
    await browser.close();
  }
})();
