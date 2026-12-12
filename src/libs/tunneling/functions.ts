import { INT_REGEX } from "../const.ts";
import { IPv6Context } from "../context/index.ts";
import { IncorrectAddressError } from "../error.ts";
import { addressEquals } from "../functions/common.ts";
import { IPv4Address, IPv6Address } from "../ipaddress/index.ts";
import { IPv6Submask } from "../submask/ipv6.ts";
import type { MethodName } from "../types/error.ts";
import type { TunnelingPrefix } from "../types/tunneling.ts";

/**
 * Copies the IPv4 part from an IPv6 address (Uint16Array) to a new IPv4Address.
 *
 * @param ipv6 - IPv6 address as Uint16Array
 * @param index - Starting index in the Uint16Array where the IPv4 part begins
 * @returns {IPv4Address} New IPv4Address instance
 */
export function copyIPv6ToIPv4Address(
  ipv6: Uint16Array,
  index: number,
  operation: (word: number) => number = (word) => word,
): IPv4Address {
  const one = operation(ipv6[index]);
  const two = operation(ipv6[index + 1]);
  return new IPv4Address([one >> 8, one & 0xff, two >> 8, two & 0xff]);
}

export type CopyIPv4ToIPv6AddressOperationCallback = (
  a: number,
  b: number,
) => number;

/**
 * Copies an IPv4 address (Uint8Array) into an IPv6 address (Uint16Array) at the specified index.
 *
 * @param ipv4 - IPv4 address as Uint8Array
 * @param ipv6 - IPv6 address as Uint16Array (will be modified)
 * @param index - Starting index in the Uint16Array where the IPv4 part should be copied
 * @returns {IPv6Address} New IPv6Address instance
 */
export function copyIPv4ToIPv6Address(
  ipv4: Uint8Array,
  ipv6: Uint16Array,
  index: number,
): IPv6Address;
/**
 * Copies an IPv4 address (Uint8Array) into an IPv6 address (Uint16Array) at the specified index
 *
 * @param ipv4 - IPv4 address as Uint8Array
 * @param ipv6 - IPv6 address as Uint16Array (will be modified)
 * @param index - Starting index in the Uint16Array where the IPv4 part should be copied
 * @param getUint16Array - Define this function returns an Uint16Array
 * @returns {Uint16Array} Modified IPv6 as Uint16Array
 */
export function copyIPv4ToIPv6Address(
  ipv4: Uint8Array,
  ipv6: Uint16Array,
  index: number,
  getUint16Array: true,
): Uint16Array;
/**
 * Copies an IPv4 address (Uint8Array) into an IPv6 address (Uint16Array) at the specified index
 *
 * @param ipv4 - IPv4 address as Uint8Array
 * @param ipv6 - IPv6 address as Uint16Array (will be modified)
 * @param index - Starting index in the Uint16Array where the IPv4 part should be copied
 * @param operation - Callback to define the operation for define the word
 * @returns {IPv6Address} New IPv6Address instance
 */
export function copyIPv4ToIPv6Address(
  ipv4: Uint8Array,
  ipv6: Uint16Array,
  index: number,
  operation: CopyIPv4ToIPv6AddressOperationCallback,
): IPv6Address;
/**
 * Copies an IPv4 address (Uint8Array) into an IPv6 address (Uint16Array) at the specified index
 *
 * @param ipv4 - IPv4 address as Uint8Array
 * @param ipv6 - IPv6 address as Uint16Array (will be modified)
 * @param index - Starting index in the Uint16Array where the IPv4 part should be copied
 * @param operation - Callback to define the operation for define the word
 * @param getUint16Array - Define this function returns an Uint16Array
 * @returns {Uint16Array} Modified IPv6 as Uint16Array
 */
export function copyIPv4ToIPv6Address(
  ipv4: Uint8Array,
  ipv6: Uint16Array,
  index: number,
  operation: CopyIPv4ToIPv6AddressOperationCallback,
  getUint16Array: true,
): Uint16Array;
export function copyIPv4ToIPv6Address(
  ipv4: Uint8Array,
  ipv6: Uint16Array,
  index: number,
  operation:
    | CopyIPv4ToIPv6AddressOperationCallback
    | boolean = copyIPv4ToIPv6AddressOperation,
  getUint16Array: boolean = false,
): IPv6Address | Uint16Array {
  if (typeof operation === "boolean") {
    getUint16Array = operation;
    operation = copyIPv4ToIPv6AddressOperation;
  }
  ipv6[index] = operation(ipv4[0], ipv4[1]);
  ipv6[index + 1] = operation(ipv4[2], ipv4[3]);
  return getUint16Array ? ipv6 : new IPv6Address(ipv6);
}

export function copyIPv4ToIPv6AddressOperation(a: number, b: number): number {
  return (a << 8) | b;
}

export function copyIPv4BigIntToIPv6BigInt(
  length: bigint,
  ipv6Prefix: bigint,
  ipv4: bigint,
): bigint {
  return ipv6Prefix | (ipv4 << (128n - length - 32n));
}

/**
 * Fills the given prefix into a full 8-element Uint16Array.
 *
 * @param prefix - The prefix to fill
 * @returns {Uint16Array} The filled prefix
 */
export function fillPrefix(prefix: Uint16Array | number[]): Uint16Array {
  const ipv6 = new Uint16Array(8);
  ipv6.set(prefix, 0);
  return ipv6;
}

function validatePrefixLength(cidr: number): boolean {
  return cidr >= 0 && cidr <= 128;
}

export function getPrefixContext(
  name: MethodName,
  prefix: TunnelingPrefix,
): IPv6Context {
  switch (typeof prefix) {
    case "string":
      const parts = prefix.split("/");

      if (parts.length !== 2) {
        throw new Error();
      }

      const [addressString, cidrString] = parts;
      if (typeof cidrString !== "string" || !INT_REGEX.test(cidrString)) {
        throw new Error();
      }
      const cidr = Number(cidrString);
      const ctx = new IPv6Context(
        IPv6Address.fromString(addressString),
        IPv6Submask.fromCidr(cidr),
      );

      if (!validatePrefixLength(cidr)) {
        invalidPrefix(name, ctx);
      }
      return ctx;
    case "object":
      if (prefix === null) {
        throw new Error("null not expected");
      }
      const ctx2 =
        prefix instanceof IPv6Context
          ? prefix
          : new IPv6Context(
              new IPv6Address(prefix.prefix),
              IPv6Submask.fromCidr(prefix.length),
            );
      if (!validatePrefixLength(ctx2.cidr)) {
        invalidPrefix(name, ctx2);
      }
      return ctx2;
    default:
      throw new Error("Unexpected arg");
  }
}

export function isValidPrefix(prefix: IPv6Context): boolean {
  return addressEquals(prefix.address.array, prefix.network.array);
}

export function invalidPrefix(method: MethodName, prefix: IPv6Context): never {
  throw new IncorrectAddressError({
    type: "invalid-prefix",
    method,
    prefix,
  });
}

export function throwIfNotIPv4(
  address: unknown,
): asserts address is IPv4Address {
  if (!(address instanceof IPv4Address)) {
    throw new IncorrectAddressError({
      type: "invalid-type",
      expected: "IPv4Address",
      variable: address,
    });
  }
}

export function throwIfNotIPv6(
  address: unknown,
): asserts address is IPv6Address {
  if (!(address instanceof IPv6Address)) {
    throw new IncorrectAddressError({
      type: "invalid-type",
      expected: "IPv6Address",
      variable: address,
    });
  }
}
