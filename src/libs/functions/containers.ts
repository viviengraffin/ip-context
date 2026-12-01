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
import { getIPv6AddressStringType } from "./check.ts";

export function getIPv4Address(arg: IPv4AddressContainer): IPv4Address {
  switch (typeof arg) {
    case "number":
      return IPv4Address.fromUint(arg);
    case "string":
      return IPv4Address.fromString(arg);
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint8Array) {
        return new IPv4Address(arg);
      }
      if (arg instanceof IPv4Address) {
        return arg;
      }
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
    default:
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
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
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
    default:
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
  }
}

export function getIPv4Submask(arg: IPv4SubmaskContainer): IPv4Submask {
  switch (typeof arg) {
    case "string":
      return IPv4Submask.fromString(arg);
    case "number":
      return IPv4Submask.fromCidr(arg);
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint8Array) {
        return new IPv4Submask(arg);
      }
      if (arg instanceof IPv4Submask) {
        return arg;
      }

      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
    default:
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
  }
}

export function getIPv6Submask(arg: IPv6SubmaskContainer): IPv6Submask {
  switch (typeof arg) {
    case "string":
      return IPv6Submask.fromString(arg);
    case "number":
      return IPv6Submask.fromCidr(arg);
    case "object":
      if (Array.isArray(arg) || arg instanceof Uint16Array) {
        return new IPv6Submask(arg);
      }
      if (arg instanceof IPv6Submask) {
        return arg;
      }
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
    default:
      throw new ContextError({
        type: "unexpected-arg",
        arg,
      });
  }
}
