import { ContextError } from "../error.ts";
import { hasCidrInString } from "../functions/common.ts";
import {
  createIPAddressFromString,
  extractCidrFromString,
} from "../functions/parsing.ts";
import { IPv4Address } from "../ipaddress/index.ts";
import { IPv4Submask, IPv6Submask } from "../submask/index.ts";
import type { NumberTypes } from "../types/common.ts";
import { IPv4Context } from "./ipv4.ts";
import { IPv6Context } from "./ipv6.ts";

/**
 * Creates a new IP context (subnet) from a string or address/submask pair.
 *
 * @param string - String in format "address/cidr" or "address" (for example: "192.168.1.0/24" or "192.168.1.0")
 * @returns {IPv4Context | IPv6Context} New IP context instance
 * @throws {ContextError} If the IP version is unknown or parameters are invalid
 *
 * @example Use with IPv4
 *
 * ```ts
 * import { context } from "@viviengraffin/ip-context";
 *
 * const ctx=context("192.168.1.1/24"); // Instance of IPv4Address
 * ```
 *
 * @example Use with IPv4 without cidr
 *
 * ```ts
 * import { context } from "@viviengraffin/ip-context";
 *
 * const ctx=context("192.168.1.1") as IPv4Address;
 * console.log(ctx.class); // "C"
 * ```
 *
 * @example Use with IPv6
 *
 * ```ts
 * import { context } from "@viviengraffin/ip-context";
 *
 * const ctx=context("2001:db6::1/64"); // Instance of IPv6Address
 * ```
 */
export function context(string: string): IPv4Context | IPv6Context;
/**
 * Creates a new IP context (subnet) from an address and a submask.
 *
 * @param ip - IP address (for example: "192.168.1.0")
 * @param submask - Submask (for example: "255.255.255.0")
 * @returns {IPv4Context | IPv6Context} New IP context instance
 * @throws {ContextError} If the IP version is unknown or parameters are invalid
 *
 * @example Use with IPv4
 *
 * ```ts
 * import { context } from "@viviengraffin/ip-context";
 *
 * const ctx=context("192.168.1.1","255.255.255.0");
 * ```
 *
 * @example Use with IPv6
 *
 * ```ts
 * import { context } from "@viviengraffin/ip-context";
 *
 * const ctx=context("2001:db6::1","ffff:ffff:ffff:ffff::");
 * ```
 */
export function context(ip: string, submask: string): IPv4Context | IPv6Context;
export function context(
  firstParam: string,
  secondParam?: string,
): IPv4Context | IPv6Context {
  let sAddress: string = "";
  let cidr: number | null = null;
  let sSubmask: string | null = null;

  if (secondParam) {
    sSubmask = secondParam;
    sAddress = firstParam;
  } else {
    if (hasCidrInString(firstParam)) {
      const rExtractCidr = extractCidrFromString(firstParam);
      sAddress = rExtractCidr.address;
      cidr = rExtractCidr.cidr;
    } else {
      sAddress = firstParam;
    }
  }

  const address = createIPAddressFromString(sAddress);

  if (address instanceof IPv4Address) {
    let submask: IPv4Submask;
    if (cidr !== null) {
      submask = IPv4Submask.fromCidr(cidr);
    } else if (sSubmask !== null) {
      submask = IPv4Submask.fromString(sSubmask);
    } else {
      const classSubmask = IPv4Submask.fromClass(address.class);
      if (classSubmask === null) {
        throw new ContextError({
          type: "ipv4-class-does-not-submask",
          address: address.toString(),
        });
      }
      submask = classSubmask;
    }

    return new IPv4Context(address, submask);
  } else {
    let submask: IPv6Submask;
    if (cidr !== null) {
      submask = IPv6Submask.fromCidr(cidr);
    } else if (sSubmask === null) {
      throw new Error();
    } else {
      submask = IPv6Submask.fromString(sSubmask);
    }

    return new IPv6Context(address, submask);
  }
}

/**
 * Creates a new IP context (subnet) from an address and a desired number of hosts.
 *
 * @param ip - IP address (for example: "192.168.1.0")
 * @param hosts - Desired number of hosts (number for IPv4, bigint for IPv6)
 * @returns {IPv4Context | IPv6Context} New IP context instance
 */
export function contextWithHosts(
  ip: string,
  hosts: NumberTypes,
): IPv4Context | IPv6Context {
  const address = createIPAddressFromString(ip);

  if (address instanceof IPv4Address) {
    if (typeof hosts !== "number") {
      throw new ContextError({
        type: "invalid-hosts-number",
        value: hosts,
      });
    }
    return new IPv4Context(address, IPv4Submask.fromHosts(hosts));
  } else {
    if (typeof hosts !== "bigint") {
      throw new ContextError({
        type: "invalid-hosts-number",
        value: hosts,
      });
    }
    return new IPv6Context(address, IPv6Submask.fromHosts(hosts));
  }
}
