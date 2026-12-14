import { expect, test } from "@playwright/test";

test("technical art lists the pipeline and the splat viewer", async ({
  page,
}) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "Current Projects" }).click();
  await page
    .getByRole("main")
    .getByRole("link", { name: "Technical Art", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Technical Art",
  );
  await expect(
    page.getByRole("navigation", { name: "Site" }).getByRole("link", {
      name: "Technical Art",
    }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("link", { name: "AI art pipeline" }),
  ).toHaveAttribute("href", "/technical-art/ai-art-pipeline");
  await expect(
    page.getByRole("link", { name: "Gaussian splats" }),
  ).toHaveAttribute("href", "/technical-art/splats");
  await expect(
    page.getByRole("link", { name: "Projection viewer" }),
  ).toHaveCount(0);
  await expect(page.getByRole("link", { name: "A-Frame robot" })).toHaveCount(
    0,
  );
});

test("old graphics links redirect to technical art", async ({ page }) => {
  const moves: [string, string][] = [
    ["/graphics", "/technical-art"],
    ["/graphics/splats", "/technical-art/splats"],
    ["/graphics/projection", "/technical-art/projection"],
  ];
  for (const [from, to] of moves) {
    const response = await page.request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe(to);
  }
  await page.goto("/graphics/splats");
  await expect(page).toHaveURL(/\/technical-art\/splats$/);
});

test("the pipeline page shows the stages and returns to the index", async ({
  page,
}) => {
  await page.goto("/technical-art/ai-art-pipeline");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "AI art pipeline",
  );
  const stages = page.getByRole("figure").getByRole("listitem");
  await expect(stages).toHaveCount(5);
  await expect(stages.first()).toContainText("Train");
  await expect(stages.last()).toContainText("Publish");
  await page.getByRole("link", { name: "Back to Technical Art" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Technical Art",
  );
});

test("the splat page credits Hover and the lion scan", async ({ page }) => {
  await page.goto("/technical-art/splats");
  await expect(
    page.getByRole("heading", { name: "Gaussian splats" }),
  ).toBeVisible();
  await expect(page.getByText("splats at Hover")).toBeVisible();
  await expect(page.getByRole("link", { name: "Renaud" })).toHaveAttribute(
    "href",
    "https://superspl.at/user?id=rohls",
  );
  const scan = await page.request.get("/technical-art/lion.v3.spz");
  expect(scan.ok()).toBeTruthy();
  await page.getByRole("link", { name: "Back to Technical Art" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Technical Art",
  );
});

test("the projection page returns to the technical art index", async ({
  page,
}) => {
  await page.goto("/technical-art/projection");
  await page.getByRole("link", { name: "Back to Technical Art" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Technical Art",
  );
});

test("the index lists the character case study and the infrastructure stub", async ({
  page,
}) => {
  await page.goto("/technical-art");
  await expect(
    page.getByRole("link", {
      name: "Game character from a written description",
    }),
  ).toHaveAttribute("href", "/technical-art/character-from-description");
  await expect(
    page.getByRole("heading", { level: 2, name: "Infrastructure" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Local GPU and MCP job server" }),
  ).toHaveAttribute("href", "/technical-art/local-gpu-and-mcp");
});

test("the character case study opens with the story and links to the GPU page", async ({
  page,
}) => {
  await page.goto("/technical-art/character-from-description");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Game character from a written description",
  );
  await expect(page.locator("blockquote").first()).toContainText(
    "three foot-tall flying squirrel",
  );
  const images = page.locator("main img");
  await expect(images).toHaveCount(39);
  await page
    .getByRole("link", { name: "how the tail was finally solved" })
    .click();
  await expect(page).toHaveURL(/#tail-update$/);
  await expect(
    page.getByRole("heading", { name: "Update, 1 December 2026: the tail" }),
  ).toBeInViewport();
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page
    .getByRole("link", { name: "Local GPU and MCP job server" })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Local GPU and MCP job server",
  );
  await page
    .getByRole("link", { name: "Game character from a written description" })
    .click();
  await expect(page).toHaveURL(/\/technical-art\/character-from-description$/);
});

test("the LoRA page loads its renders and links both character pages together", async ({
  page,
}) => {
  await page.goto("/technical-art");
  await page
    .getByRole("link", { name: "Training a LoRA for a generated character" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Training a LoRA for a generated character",
  );
  const images = page.locator("main img");
  await expect(images).toHaveCount(49);
  await expect(
    page.getByText("Canon v5, the current canon.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("The character, canon v1.")).toBeVisible();
  await expect(
    page
      .getByRole("figure")
      .filter({ hasText: "The lineage of canon v1" })
      .getByRole("listitem"),
  ).toHaveCount(7);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page
    .getByRole("main")
    .getByRole("link", { name: "Game character from a written description" })
    .click();
  await expect(page).toHaveURL(/\/technical-art\/character-from-description$/);
  await page
    .getByRole("link", { name: "Training a LoRA for a generated character" })
    .click();
  await expect(page).toHaveURL(/\/technical-art\/character-lora$/);
});

test("old character page links redirect to the renamed pages", async ({
  page,
}) => {
  const moves: [string, string][] = [
    [
      "/technical-art/courts-the-storm",
      "/technical-art/character-from-description",
    ],
    ["/technical-art/courts-lora", "/technical-art/character-lora"],
    ["/technical-art/courts/final.webp", "/technical-art/character/final.webp"],
  ];
  for (const [from, to] of moves) {
    const response = await page.request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe(to);
  }
});

test("the GPU page describes the Photoshop job flow", async ({ page }) => {
  await page.goto("/technical-art/local-gpu-and-mcp");
  await expect(
    page.getByRole("heading", { level: 2, name: "Photoshop in the loop" }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("figure")
      .filter({ hasText: "One Photoshop job" })
      .getByRole("listitem"),
  ).toHaveCount(5);
});

test("the GPU page explains how the second PC is tasked", async ({ page }) => {
  await page.goto("/technical-art/local-gpu-and-mcp");
  await expect(
    page.getByRole("heading", { level: 2, name: "Running the second PC" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "LoRA pilot" })).toHaveAttribute(
    "href",
    "/technical-art/character-lora#pilot",
  );
});

test("the woodcut LoRA page loads its sheets and returns to the index", async ({
  page,
}) => {
  await page.goto("/technical-art");
  await page
    .getByRole("link", { name: "Training a woodcut style LoRA" })
    .click();
  await expect(page).toHaveURL(/\/technical-art\/woodcut-lora$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Training a woodcut style LoRA",
  );
  await expect(
    page.getByRole("heading", { level: 2, name: "Conclusion" }),
  ).toBeVisible();
  const images = page.locator("main img");
  await expect(images).toHaveCount(9);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0);
  }
  await page.getByRole("link", { name: "Back to Technical Art" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Technical Art",
  );
});

test("each journal page opens with a TL;DR and its lessons", async ({
  page,
}) => {
  const pages = [
    "/technical-art/ai-art-pipeline",
    "/technical-art/character-from-description",
    "/technical-art/character-lora",
    "/technical-art/local-gpu-and-mcp",
    "/technical-art/woodcut-lora",
  ];
  for (const path of pages) {
    await page.goto(path);
    const tldr = page.getByRole("complementary", { name: "TL;DR" });
    await expect(tldr).toBeVisible();
    await expect(
      tldr.getByRole("heading", { level: 3, name: "What I learned" }),
    ).toBeVisible();
    await expect(tldr.getByRole("listitem").first()).toBeVisible();
    // It is the first section after the h1.
    await expect(
      page.getByRole("main").getByRole("heading", { level: 2 }).first(),
    ).toHaveText("TL;DR");
  }
});
