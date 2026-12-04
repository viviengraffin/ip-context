import { describe, expect, test } from "vitest";
import { IPv4Address, IPv6Address } from "../../src/main.ts";

describe("IPv4", () => {
  test("192.168.0.1", () => {
    expect(IPv4Address.isValidAddress("192.168.0.1")).toBe(true);
  });

  test("255.255.255.255", () => {
    expect(IPv4Address.isValidAddress("255.255.255.255")).toBe(true);
  });

  test("0.0.0.0", () => {
    expect(IPv4Address.isValidAddress("0.0.0.0")).toBe(true);
  });

  test("256.255.255.255", () => {
    expect(IPv4Address.isValidAddress("256.255.255.255")).toBe(false);
  });

  test("-1.0.0.0", () => {
    expect(IPv4Address.isValidAddress("-1.0.0.0")).toBe(false);
  });

  test("1.2.3.4.5", () => {
    expect(IPv4Address.isValidAddress("1.2.3.4.5")).toBe(false);
  });

  test("1.2.3", () => {
    expect(IPv4Address.isValidAddress("1.2.3")).toBe(false);
  });
});

describe("IPv6", () => {
  test("2001:db8::1", () => {
    expect(IPv6Address.isValidAddress("2001:db8::1")).toBe(true);
  });

  test("ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff", () => {
    expect(
      IPv6Address.isValidAddress("ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff"),
    ).toBe(true);
  });

  test("::", () => {
    expect(IPv6Address.isValidAddress("::")).toBe(true);
  });

  test("2001:db8::fg", () => {
    expect(IPv6Address.isValidAddress("2001:db8::fg")).toBe(false);
  });

  test("1:2:3:4:5", () => {
    expect(IPv6Address.isValidAddress("1:2:3:4:5")).toBe(false);
  });

  test("1:2:3:4:5:6:7:8:9", () => {
    expect(IPv6Address.isValidAddress("1:2:3:4:5:6:7:8:9")).toBe(false);
  });
});
