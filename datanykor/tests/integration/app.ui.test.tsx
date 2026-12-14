import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "@/app/App";

describe("Integration UI: DataNykor App Flow", () => {
  it("loads synthetic sample, renders transparent score and findings, and clears memory on reset", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "DataNykor" })).toBeInTheDocument();

    const sampleButton = screen.getByRole("button", {
      name: /testar com csv sintético/i,
    });
    fireEvent.click(sampleButton);

    await waitFor(() => {
      expect(screen.getByText(/quality score transparente/i)).toBeInTheDocument();
    });

    expect(screen.getByText("exemplo_sintetico_datanykor.csv")).toBeInTheDocument();
    expect(screen.getByText("EMPTY_COLUMN")).toBeInTheDocument();
    expect(screen.getByText("EXACT_DUPLICATE_ROWS")).toBeInTheDocument();

    const resetButton = screen.getByRole("button", { name: /limpar memória/i });
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(
        screen.queryByText(/quality score transparente/i)
      ).not.toBeInTheDocument();
    });
  });
});
