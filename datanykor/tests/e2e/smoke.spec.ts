import path from "node:path";
import { expect, test } from "@playwright/test";

test("analyzes an uploaded CSV without external requests", async ({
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

  await expect(page.getByText("Nota de qualidade")).toBeVisible();
  await expect(page.getByText("anomalies-known.csv")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Coluna vazia" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Linhas repetidas" })).toBeVisible();

  await page.getByLabel("Filtrar por severidade").selectOption("error");
  await expect(page.getByRole("heading", { name: "Coluna vazia" })).toBeVisible();

  await page.getByRole("button", { name: /analisar outro arquivo/i }).click();
  await expect(page.getByText("Nota de qualidade")).toBeHidden();

  expect(externalRequests).toEqual([]);
});
