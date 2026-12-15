import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "@/app/App";

describe("App", () => {
  it("analyzes the sample file and goes back to the start on reset", async () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "DataNykor" })).toBeInTheDocument();

    const sampleButton = screen.getByRole("button", {
      name: /abrir este exemplo/i,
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

  it("explains when the file has no data rows instead of showing a score", async () => {
    render(<App />);

    const file = new File(["id,nome"], "vazio.csv", { type: "text/csv" });
    // jsdom does not implement File.arrayBuffer
    file.arrayBuffer = async () => new TextEncoder().encode("id,nome").buffer;
    fireEvent.change(screen.getByLabelText("Selecionar arquivo CSV"), {
      target: { files: [file] },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(/não tem linhas de dados/i);
    expect(screen.queryByText(/nota de qualidade/i)).not.toBeInTheDocument();
  });
});
