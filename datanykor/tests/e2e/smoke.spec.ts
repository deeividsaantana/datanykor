import path from "node:path";
import { expect, test } from "@playwright/test";

test("uploads CSV fixture, renders quality diagnostics and filters with zero external network requests", async ({
  page,
}) => {
  const externalRequests: string[] = [];

  page.on("request", (request) => {
    const url = request.url();
    if (
      !url.startsWith("http://127.0.0.1:4173") &&
      !url.startsWith("data:") &&
      !url.startsWith("blob:")
    ) {
      externalRequests.push(url);
    }
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "DataNykor" })).toBeVisible();

  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles(
    path.resolve(process.cwd(), "tests/fixtures/anomalies-known.csv")
  );

  await expect(page.getByText("Quality Score Transparente")).toBeVisible();
  await expect(page.getByText("anomalies-known.csv")).toBeVisible();
  await expect(page.getByText("EMPTY_COLUMN")).toBeVisible();
  await expect(page.getByText("EXACT_DUPLICATE_ROWS")).toBeVisible();

  await page.getByLabel("Filtrar por severidade").selectOption("error");
  await expect(page.getByText("EMPTY_COLUMN")).toBeVisible();

  await page.getByRole("button", { name: /limpar memória/i }).click();
  await expect(page.getByText("Quality Score Transparente")).toBeHidden();

  expect(externalRequests).toEqual([]);
});
