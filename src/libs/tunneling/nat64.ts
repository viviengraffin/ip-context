import { IPv6Context } from "../context/index.ts";
import { IncorrectAddressError } from "../error.ts";
import { IPv4Address, IPv6Address } from "../ipaddress/index.ts";
import { IPv6Submask } from "../submask/ipv6.ts";
import type { TunnelingPrefix } from "../types/tunneling.ts";
import {
  copyIPv4BigIntToIPv6BigInt,
  getPrefixContext,
  invalidPrefix,
  isValidPrefix,
  throwIfNotIPv4,
  throwIfNotIPv6,
} from "./functions.ts";
import type { TunnelingMode } from "./index.ts";

const DEFAULT_NAT64_PREFIX = new IPv6Context(
  new IPv6Address(new Uint16Array([0x0064, 0xff9b, 0, 0, 0, 0, 0, 0])),
  IPv6Submask.fromCidr(96),
);

function manageReservedBits(
  ipv4: bigint,
  prefix: bigint,
  firstPartRightShift: bigint,
  lastPartMask: bigint,
  firstPartLeftShift: bigint,
  lastPartLeftShift: bigint,
): bigint {
  const firstPart = ipv4 >> firstPartRightShift;
  const lastPart = ipv4 & lastPartMask;

  let result = prefix;
  result |= firstPart << firstPartLeftShift;
  result |= lastPart << lastPartLeftShift;

  return result;
}

function getIPv4Address(
  ipv6: bigint,
  firstPartRightShift: bigint,
  firstPartMask: bigint,
  lastPartRightShift: bigint,
  lastPartMask: bigint,
  firstPartLeftShift: bigint,
): bigint {
  const firstPart = (ipv6 >> firstPartRightShift) & firstPartMask;
  const secondPart = (ipv6 >> lastPartRightShift) & lastPartMask;

  return (firstPart << firstPartLeftShift) | secondPart;
}

function invalidCidr(cidr: number): never {
  throw new IncorrectAddressError({
    type: "nat64-invalid-cidr",
    cidr,
  });
}

function hasReservedBits(bigint: bigint): boolean {
  return ((bigint >> 56n) & 0xffn) === 0n;
}

/**
 * NAT64 IPv6 address conversion mode.
 * See [RFC 6052](https://tools.ietf.org/html/rfc6052)
 */
export class NAT64 implements TunnelingMode {
  static isValid(
    ipv6: IPv6Address,
    prefix: TunnelingPrefix = DEFAULT_NAT64_PREFIX,
  ): boolean {
    const prefixCtx = getPrefixContext("nat64", prefix);
    return this.isValidPrefix(prefixCtx) && prefixCtx.includes(ipv6);
  }

  static isValidPrefix(prefix: TunnelingPrefix): boolean {
    const prefixCtx = getPrefixContext("nat64", prefix);
    return (
      this.isValidPrefixLength(prefixCtx.cidr) &&
      isValidPrefix(prefixCtx) &&
      (prefixCtx.cidr === 96 || hasReservedBits(prefixCtx.network.toBigInt()))
    );
  }

  static isValidPrefixLength(length: number): boolean {
    switch (length) {
      case 32:
      case 40:
      case 48:
      case 56:
      case 64:
      case 96:
        return true;
      default:
        return false;
    }
  }

  static toIPv4(
    ipv6: IPv6Address,
    prefix: TunnelingPrefix = DEFAULT_NAT64_PREFIX,
  ): IPv4Address {
    throwIfNotIPv6(ipv6);
    const prefixCtx = getPrefixContext("nat64", prefix);

    if (!this.isValidPrefix(prefixCtx)) {
      invalidPrefix("nat64", prefixCtx);
    }

    if (!prefixCtx.includes(ipv6)) {
      throw new IncorrectAddressError({
        type: "invalid-ipv6-tunneling",
        method: "nat64",
        address: ipv6.toString(),
      });
    }

    switch (prefixCtx.cidr) {
      case 32:
        return IPv4Address.fromBigInt((ipv6.toBigInt() >> 64n) & 0xffffffffn);
      case 40:
        return IPv4Address.fromBigInt(
          getIPv4Address(ipv6.toBigInt(), 64n, 0xffffffn, 48n, 0xffn, 8n),
        );
      case 48:
        return IPv4Address.fromBigInt(
          getIPv4Address(ipv6.toBigInt(), 64n, 0xffffn, 40n, 0xffffn, 16n),
        );
      case 56:
        return IPv4Address.fromBigInt(
          getIPv4Address(ipv6.toBigInt(), 64n, 0xffn, 32n, 0xffffffn, 24n),
        );
      case 64:
        return IPv4Address.fromBigInt((ipv6.toBigInt() >> 24n) & 0xffffffffn);
      case 96:
        return IPv4Address.fromBigInt(ipv6.toBigInt() & 0xffffffffn);
      default:
        invalidCidr(prefixCtx.cidr);
    }
  }

  static toIPv6(
    ipv4: IPv4Address,
    prefix: TunnelingPrefix = DEFAULT_NAT64_PREFIX,
  ): IPv6Address {
    throwIfNotIPv4(ipv4);
    const prefixCtx = getPrefixContext("nat64", prefix);
    if (!this.isValidPrefix(prefixCtx)) {
      invalidPrefix("nat64", prefixCtx);
    }

    const ipv4BigInt = ipv4.toBigInt();
    const prefixBigInt = prefixCtx.network.toBigInt();

    switch (prefixCtx.cidr) {
      case 96:
        return IPv6Address.fromBigInt(
          copyIPv4BigIntToIPv6BigInt(96n, prefixBigInt, ipv4BigInt),
        );
      case 64:
        return IPv6Address.fromBigInt(
          copyIPv4BigIntToIPv6BigInt(72n, prefixBigInt, ipv4BigInt),
        );
      case 56:
        return IPv6Address.fromBigInt(
          manageReservedBits(
            ipv4BigInt,
            prefixBigInt,
            24n,
            0xffffffn,
            64n,
            32n,
          ),
        );
      case 48:
        return IPv6Address.fromBigInt(
          manageReservedBits(ipv4BigInt, prefixBigInt, 16n, 0xffffn, 64n, 40n),
        );
      case 40:
        return IPv6Address.fromBigInt(
          manageReservedBits(ipv4BigInt, prefixBigInt, 8n, 0xffn, 64n, 48n),
        );
      case 32:
        return IPv6Address.fromBigInt(
          copyIPv4BigIntToIPv6BigInt(32n, prefixBigInt, ipv4BigInt),
        );
      default:
        invalidCidr(prefixCtx.cidr);
    }
  }
}
