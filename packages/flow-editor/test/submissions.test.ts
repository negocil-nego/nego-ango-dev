import { describe, expect, it } from "vitest";
import { isFiltering, noFilters, toQuery } from "../src/submissions/filters";
import { timeAgo } from "../src/submissions/time-ago";

describe("filtros das submissões", () => {
  it("só envia o que foi escolhido", () => {
    expect(toQuery(noFilters, 2)).toBe("page=2");
    expect(isFiltering(noFilters)).toBe(false);
    const query = new URLSearchParams(
      toQuery({ search: "a&b", status: "DEAD", service: "s1", days: 0 }, 0),
    );
    expect(Object.fromEntries(query)).toEqual({
      page: "0",
      search: "a&b",
      status: "DEAD",
      service: "s1",
    });
  });

  it("conta os dias a partir da meia-noite, com o de hoje incluído", () => {
    const now = new Date(2027, 0, 3, 15, 30);
    const from = (days: number) =>
      new URLSearchParams(toQuery({ ...noFilters, days }, 0, now)).get("from");
    expect(from(1)).toBe(new Date(2027, 0, 3).toISOString());
    expect(from(7)).toBe(new Date(2026, 11, 28).toISOString());
  });
});

describe("timeAgo", () => {
  const now = Date.parse("2026-12-30T12:00:00Z");
  it("usa a maior unidade que couber", () => {
    expect(timeAgo("2026-12-30T11:59:40Z", now)).toBe("agora mesmo");
    expect(timeAgo("2026-12-30T12:05:00Z", now)).toBe("agora mesmo");
    expect(timeAgo("2026-12-30T11:57:00Z", now)).toContain("3");
    expect(timeAgo("2026-12-29T11:00:00Z", now)).toBe("ontem");
  });
});
