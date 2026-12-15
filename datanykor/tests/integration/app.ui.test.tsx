import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "@/app/App";

describe("App", () => {
  it("analyzes the sample file and goes back to the start on reset", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "DataNykor" })).toBeInTheDocument();

    const sampleButton = screen.getByRole("button", {
      name: /use um exemplo/i,
    });
    fireEvent.click(sampleButton);

    await waitFor(() => {
      expect(screen.getByText(/nota de qualidade/i)).toBeInTheDocument();
    });

    expect(screen.getByText("exemplo.csv")).toBeInTheDocument();
    expect(screen.getByText("Coluna vazia")).toBeInTheDocument();
    expect(screen.getByText("Linhas repetidas")).toBeInTheDocument();

    const resetButton = screen.getByRole("button", { name: /analisar outro arquivo/i });
    fireEvent.click(resetButton);

    await waitFor(() => {
      expect(
        screen.queryByText(/nota de qualidade/i)
      ).not.toBeInTheDocument();
    });
  });
});
