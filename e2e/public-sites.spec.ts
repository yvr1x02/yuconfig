import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("public sites", () => {
  test("home lists the demo sites", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Il sito della tua attività");
    await expect(page.locator('a[href^="/s/"]')).toHaveCount(7);
  });

  test("a demo site renders its blocks, structured data and English version", async ({ page }) => {
    await page.goto("/s/mulino-vecchio");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Trattoria Il Mulino Vecchio");
    await expect(page.getByRole("heading", { name: "Il menù" })).toBeVisible();
    await expect(page.getByText("Sito dimostrativo")).toBeVisible();

    const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
    expect(jsonLd["@type"]).toBe("Restaurant");
    expect(jsonLd.openingHoursSpecification.length).toBeGreaterThan(5);

    await page.getByRole("link", { name: "en", exact: true }).click();
    await expect(page).toHaveURL(/\/s\/mulino-vecchio\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "Menu", exact: true })).toBeVisible();
  });

  test("the open-now badge is computed in the browser", async ({ page }) => {
    await page.goto("/s/lume");
    await expect(page.getByRole("status").filter({ hasText: /Aperto ora|Chiuso ora|chiusura/ })).toBeVisible();
  });

  test("unknown sites show the site 404 page", async ({ page }) => {
    await page.goto("/s/non-esiste");
    await expect(page.getByRole("heading", { name: "Questa pagina non esiste" })).toBeVisible();
  });

  for (const path of ["/", "/s/mulino-vecchio", "/s/legno-vivo", "/crea"]) {
    test(`no serious accessibility issues on ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`))).toEqual([]);
    });
  }
});
