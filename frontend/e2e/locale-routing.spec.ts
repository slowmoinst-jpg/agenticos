import { expect, test } from "./fixtures";

test.describe("locale routing over HTTP", () => {
  for (const path of ["/login", "/dashboard", "/chat"]) {
    test(`restores the English document from ${path} without a redirect loop`, async ({
      request,
    }) => {
      const response = await request.get(path, {
        headers: { Cookie: "NEXT_LOCALE=en" },
        maxRedirects: 3,
      });

      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toContain("text/html");
      expect(new URL(response.url()).pathname).toBe(`/en${path}`);
    });
  }

  test("serves Russian sign-in when no language was chosen", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/login");

    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByLabel("Электронная почта")).toBeVisible();
    await expect(page.getByRole("button", { name: "Войти", exact: true })).toBeVisible();
  });

  test("serves a client navigation as RSC rather than redirecting back to itself", async ({
    request,
  }) => {
    const response = await request.get("/chat", {
      headers: { Cookie: "NEXT_LOCALE=en", RSC: "1" },
      maxRedirects: 3,
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/x-component");
  });

  test("restores Polish on an unprefixed navigation", async ({ request }) => {
    const response = await request.get("/chat", {
      headers: { Cookie: "NEXT_LOCALE=pl" },
      maxRedirects: 3,
    });

    expect(response.status()).toBe(200);
    expect(new URL(response.url()).pathname).toBe("/pl/chat");
  });
});
