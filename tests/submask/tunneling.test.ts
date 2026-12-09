import { describe, expect, test } from "vitest";
import { IPv4Address, IPv6Address } from "../../src/libs/ipaddress/index.ts";
import { TUNNELING_MODES } from "../../src/libs/tunneling/object.ts";

describe("Mapped", () => {
  test("IPv6Address.toIPv4Address", () => {
    expect(
      IPv6Address.fromIPv4MappedString("::ffff:192.168.0.1")
        .toIPv4Address(TUNNELING_MODES.MAPPED)
        .equals(new IPv4Address([192, 168, 0, 1])),
    ).toBe(true);
  });

  test("IPv4Address.toIPv6Address", () => {
    expect(
      IPv4Address.fromString("172.10.5.10")
        .toIPv6Address(TUNNELING_MODES.MAPPED)
        .equals(new IPv6Address([0, 0, 0, 0, 0, 0xffff, 0xac0a, 0x050a])),
    ).toBe(true);
  });
});

describe("6to4", () => {
  test("IPv6Address.toIPv4Address", () => {
    expect(
      IPv6Address.fromString("2002:c0a8:1::")
        .toIPv4Address(TUNNELING_MODES.SIX_TO_FOUR)
        .equals(new IPv4Address([192, 168, 0, 1])),
    ).toBe(true);
  });

  test("IPv4Address.toIPv6Address", () => {
    expect(
      IPv4Address.fromString("172.10.5.10")
        .toIPv6Address(TUNNELING_MODES.SIX_TO_FOUR)
        .equals(new IPv6Address([0x2002, 0xac0a, 0x050a, 0, 0, 0, 0, 0])),
    ).toBe(true);
  });
});

describe("NAT64", () => {
  test("toIPv6 well known", () => {
    expect(
      TUNNELING_MODES.NAT64.toIPv6(
        IPv4Address.fromString("192.168.0.1"),
      ).toString(),
    ).toBe("64:ff9b::c0a8:1");
  });

  test("toIPv6 correct", () => {
    expect(
      TUNNELING_MODES.NAT64.toIPv6(
        IPv4Address.fromString("192.168.0.1"),
        "2001:db8::/32",
      ).toString(),
    ).toBe("2001:db8:c0a8:1::");
  });

  test("toIPv6 incorrect submask", () => {
    expect(() =>
      TUNNELING_MODES.NAT64.toIPv6(
        IPv4Address.fromString("192.168.0.1"),
        "2001:db8::/16",
      ),
    ).toThrow();
  });

  test("toIPv6 prefix is not a network address", () => {
    expect(() =>
      TUNNELING_MODES.NAT64.toIPv6(
        IPv4Address.fromString("192.168.0.1"),
        "2001:db8::1/32",
      ),
    ).toThrow();
  });

  test("toIPv4 well known", () => {
    expect(
      TUNNELING_MODES.NAT64.toIPv4(
        IPv6Address.fromString("64:ff9b::c0a8:1"),
      ).toString(),
    ).toBe("192.168.0.1");
  });

  test("toIPv4 correct", () => {
    expect(
      TUNNELING_MODES.NAT64.toIPv4(
        IPv6Address.fromString("2001:db8:c0a8:1::"),
        "2001:db8::/32",
      ).toString(),
    ).toBe("192.168.0.1");
  });

  test("toIPv4 incorrect submask", () => {
    expect(() =>
      TUNNELING_MODES.NAT64.toIPv4(
        IPv6Address.fromString("2001:db8:c0a8:1::"),
        "2001:db8::/16",
      ),
    ).toThrow();
  });

  test("toIPv4 prefix is not a network address", () => {
    expect(() =>
      TUNNELING_MODES.NAT64.toIPv4(IPv6Address.fromString("2001:db8::1/32")),
    ).toThrow();
  });

  test("toIPv6 -> toIPv4", () => {
    const ipv4 = IPv4Address.fromString("192.168.0.1");
    const ipv6 = TUNNELING_MODES.NAT64.toIPv6(ipv4, "2001:db8::/40");

    expect(TUNNELING_MODES.NAT64.toIPv4(ipv6, "2001:db8::/40").toString()).toBe(
      "192.168.0.1",
    );
  });
});
