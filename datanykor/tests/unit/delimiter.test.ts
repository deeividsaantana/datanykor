import { describe, expect, it } from "vitest";
import { findLikelyDelimiter } from "@/utils";

describe("findLikelyDelimiter", () => {
  it("points to the separator left inside a single column name", () => {
    expect(findLikelyDelimiter(["id,nome,valor"], ";")).toBe(",");
    expect(findLikelyDelimiter(["id;nome"], ",")).toBe(";");
  });

  it("stays quiet when the file was split or really has one column", () => {
    expect(findLikelyDelimiter(["id", "nome"], ",")).toBeNull();
    expect(findLikelyDelimiter(["nome"], ",")).toBeNull();
  });
});
