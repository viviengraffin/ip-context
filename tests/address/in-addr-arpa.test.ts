import { describe, expect, test } from "vitest";
import { IPv4Address } from "../../src/main.ts";

describe("in-addr.arpa", () => {
  test("4.4.8.8.in-addr.arpa", () => {
    expect(
      IPv4Address.fromInAddrArpaString("4.4.8.8.in-addr.arpa").toString(),
    ).toBe("8.8.4.4");
  });

  test("1.0.168.192.in-addr.arpa", () => {
    expect(
      IPv4Address.fromInAddrArpaString("1.0.168.192.in-addr.arpa").toString(),
    ).toBe("192.168.0.1");
  });

  test("4..4.8.in-addr.arpa", () => {
    expect(() =>
      IPv4Address.fromInAddrArpaString("4..4.8.in-addr.arpa"),
    ).toThrow();
  });

  test("4.4.8.8", () => {
    expect(() => IPv4Address.fromInAddrArpaString("4.4.8.8")).toThrow();
  });

  test("256.8.8.8.in-addr.arpa", () => {
    expect(() =>
      IPv4Address.fromInAddrArpaString("256.8.8.8.in-addr.arpa"),
    ).toThrow();
  });
});
