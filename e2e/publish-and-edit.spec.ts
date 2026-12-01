import { expect, test } from "@playwright/test";
import { ADMIN, signIn } from "./helpers";

const OWNER = "titolare@yuconfig.test";

// One story, in order: the admin publishes a site, restyles it, the owner updates it.
test.describe.serial("publish and edit a site", () => {
  test("the admin publishes a site from the configurator", async ({ page }) => {
    await signIn(page, ADMIN);
    await page.goto("/crea");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByRole("tab", { name: "Attività" }).click();
    await page.getByLabel("Nome", { exact: true }).fill("Lume");
    await page.getByRole("button", { name: "Crea sito" }).click();

    // The address is checked while typing.
    await expect(page.getByText("Già usato da un altro sito")).toBeVisible();
    await page.getByLabel("Indirizzo", { exact: true }).fill("osteria-e2e");
    await expect(page.getByText("Disponibile")).toBeVisible();
    await page.getByLabel("Email del titolare (facoltativa)").fill(OWNER);
    await page.getByRole("button", { name: "Pubblica" }).click();
    await expect(page.getByText("È online.")).toBeVisible();

    await page.goto("/s/osteria-e2e");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lume");
  });

  test("the admin changes the style of the live site", async ({ page, request }) => {
    await signIn(page, ADMIN);
    await page.getByRole("link", { name: "Modifica" }).last().click();
    await page.getByRole("link", { name: "Cambia struttura e stile nel configuratore" }).click();
    await page.getByRole("tab", { name: "Stile" }).click();
    await page.getByTitle("Lavanda").click();
    await page.getByRole("button", { name: "Salva e pubblica" }).click();
    await expect(page.getByText(/Salvato alle/)).toBeVisible();

    const html = await (await request.get("/s/osteria-e2e")).text();
    expect(html.toUpperCase()).toContain("#6A4BB5");
  });

  test("the owner closes for a day in one tap", async ({ page, request }) => {
    await signIn(page, OWNER);
    await page.getByRole("link", { name: "Modifica" }).click();
    await expect(page.getByRole("heading", { name: "Devi chiudere?" })).toBeVisible();
    await expect(page.getByText("Cambia struttura e stile")).toHaveCount(0);

    await page.getByRole("button", { name: "Chiudi domani" }).click();
    await expect(page.getByText("Chiuso domani: il sito è aggiornato.")).toBeVisible();
    expect(await (await request.get("/s/osteria-e2e")).text()).toContain("validFrom");

    await page.getByRole("button", { name: "Togli" }).first().click();
    await expect(page.getByText("Chiusura tolta")).toBeVisible();
  });

  test("the owner can't open the configurator", async ({ page }) => {
    await signIn(page, OWNER);
    await page.goto("/crea?site=00000000-0000-0000-0000-000000000000");
    await expect(page.getByRole("button", { name: "Salva e pubblica" })).toHaveCount(0);
  });
});
