import { expect, test } from "@playwright/test";

test.describe("configurator (visitor)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/crea");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test("selecting a section in the preview opens its settings", async ({ page }) => {
    await page.locator('[data-block="menu"]').click();
    await expect(page.getByRole("button", { name: "← Tutte le sezioni" })).toBeVisible();
    await page.getByRole("radio", { name: "Schede" }).click();
    await expect(page.getByRole("radio", { name: "Schede" })).toHaveAttribute("aria-checked", "true");
  });

  test("structural changes can be undone and redone", async ({ page }) => {
    const blocks = page.locator("[data-block]");
    const before = await blocks.count();
    await page.locator('[data-block="menu"]').click();
    await page.getByRole("toolbar").getByRole("button", { name: "Duplica" }).click();
    await expect(blocks).toHaveCount(before + 1);
    await page.keyboard.press("ControlOrMeta+z");
    await expect(blocks).toHaveCount(before);
    await page.keyboard.press("ControlOrMeta+Shift+z");
    await expect(blocks).toHaveCount(before + 1);
  });

  test("a new section is inserted where it was asked", async ({ page }) => {
    await page.locator('[data-block="chi-siamo"]').click();
    await page.getByRole("button", { name: "+ Aggiungi sezione qui sotto" }).click();
    await page.getByRole("button", { name: /^Citazione/ }).click();
    const order = await page
      .locator("[data-block]")
      .evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.block));
    expect(order.slice(0, 3)).toEqual(["apertura", "chi-siamo", "quote"]);
  });

  test("style changes reach the preview and the draft survives a reload", async ({ page }) => {
    await page.getByRole("tab", { name: "Stile" }).click();
    await page.getByTitle("Lavanda").click();
    await page.getByRole("tab", { name: "Attività" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Bottega di Prova");
    await expect(page.locator("[data-block]").first()).toContainText("Bottega di Prova");
    await page.reload();
    await page.getByRole("tab", { name: "Attività" }).click();
    await expect(page.getByLabel("Nome", { exact: true })).toHaveValue("Bottega di Prova");
  });

  test("errors point to the field to fix", async ({ page }) => {
    await page.getByRole("tab", { name: "Attività" }).click();
    await page.getByLabel("CAP").fill("12");
    await page.getByRole("tab", { name: "Pagina" }).click();
    await page.getByRole("button", { name: "Mostrami dove" }).click();
    await expect(page.getByLabel("CAP")).toBeFocused();
  });

  test("visitors can't publish", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Crea sito" })).toHaveCount(0);
  });
});
