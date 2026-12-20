import { ContextError } from "../error.ts";
import { IPv4Address } from "../ipaddress/ipv4.ts";
import { IPv6Address } from "../ipaddress/ipv6.ts";
import { IPv4Submask, IPv6Submask } from "../submask/index.ts";
import type {
  IPv4AddressContainer,
  IPv4SubmaskContainer,
  IPv6AddressContainer,
  IPv6SubmaskContainer,
} from "../types/containers.ts";
import { getIPv4AddressStringType, getIPv6AddressStringType } from "./check.ts";

function unexpectedArg(arg: unknown): never {
  throw new ContextError({
    type: "unexpected-arg",
    arg,
  });
}

export function getIPv4Address(arg: IPv4AddressContainer): IPv4Address {
  switch (typeof arg) {
    case "number":
      return IPv4Address.fromUint(arg);
    case "bigint":
      return IPv4Address.fromBigInt(arg);
    case "string":
      switch (getIPv4AddressStringType(arg)) {
        case "in-addr.arpa":
          return IPv4Address.fromInAddrArpaString(arg);
        case "normal":
          return IPv4Address.fromString(arg);
        default:
          unexpectedArg(arg);
      }
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint8Array) {
        return new IPv4Address(arg);
      }
      if (arg instanceof IPv4Address) {
        return arg;
      }
      unexpectedArg(arg);
    default:
      unexpectedArg(arg);
  }
}

export function getIPv6Address(arg: IPv6AddressContainer): IPv6Address {
  switch (typeof arg) {
    case "bigint":
      return IPv6Address.fromUint(arg);
    case "string":
      switch (getIPv6AddressStringType(arg)) {
        case "ip6.arpa":
          return IPv6Address.fromIP6ArpaString(arg);
        case "mapped":
          return IPv6Address.fromIPv4MappedString(arg);
        case "normal":
          return IPv6Address.fromString(arg);
        default:
          throw new Error();
      }
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint16Array) {
        return new IPv6Address(arg);
      }
      if (arg instanceof IPv6Address) {
        return arg;
      }
      unexpectedArg(arg);
    default:
      unexpectedArg(arg);
  }
}

export function getIPv4Submask(arg: IPv4SubmaskContainer): IPv4Submask {
  switch (typeof arg) {
    case "string":
      return IPv4Submask.fromString(arg);
    case "bigint":
      return IPv4Submask.fromBigInt(arg);
    case "number":
      return IPv4Submask.fromCidr(arg);
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint8Array) {
        return new IPv4Submask(arg);
      }
      if (arg instanceof IPv4Submask) {
        return arg;
      }

      unexpectedArg(arg);
    default:
      unexpectedArg(arg);
  }
}

export function getIPv6Submask(arg: IPv6SubmaskContainer): IPv6Submask {
  switch (typeof arg) {
    case "string":
      return IPv6Submask.fromString(arg);
    case "number":
      return IPv6Submask.fromCidr(arg);
    case "bigint":
      return IPv6Submask.fromBigInt(arg);
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint16Array) {
        return new IPv6Submask(arg);
      }
      if (arg instanceof IPv6Submask) {
        return arg;
      }
      unexpectedArg(arg);
    default:
      unexpectedArg(arg);
  }
}
