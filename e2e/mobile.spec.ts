import { expect, test } from "@playwright/test";

test.describe("on a phone", () => {
  test("sites show the call bar and the section row", async ({ page }) => {
    await page.goto("/s/mulino-vecchio");
    await expect(page.getByRole("navigation", { name: "Sezioni" }).last()).toBeVisible();
    const actions = page.getByRole("navigation", { name: "Chiama" });
    await expect(actions.getByRole("link", { name: "Chiama" })).toHaveAttribute("href", /^tel:/);
  });

  test("the configurator switches between editing and preview", async ({ page }) => {
    await page.goto("/crea");
    await page.getByRole("tab", { name: "Anteprima" }).click();
    await expect(page.locator("[data-block]").first()).toBeVisible();
    await page.locator('[data-block="menu"]').click();
    await expect(page.getByRole("button", { name: "← Tutte le sezioni" })).toBeVisible();
  });
});
