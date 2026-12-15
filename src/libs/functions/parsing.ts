import {
  BINARY_REGEX,
  HEX_REGEX,
  INT_REGEX,
  IPv4_ITEM_REGEX,
  IPv6_ITEM_REGEX,
  URL_IPv4_REGEXP,
  URL_IPv6_REGEXP,
  URL_REGEXP_DELETE_HOOKS,
} from "../const.ts";
import { ContextError, IncorrectAddressError, URLError } from "../error.ts";
import { IPv4Address, IPv6Address } from "../ipaddress/index.ts";
import type {
  AddressVersions,
  ExtractCidrFromStringResult,
  NumberConstructorForVersion,
  NumberTypeForVersion,
} from "../types/address.ts";
import type {
  NumberConstructors,
  NumberTypeForConstructor,
  ParseThrowFunction,
  ParseUrlResult,
} from "../types/common.ts";
import { getIPv4AddressStringType, getIPv6AddressStringType } from "./check.ts";

/**
 * Count the number of zero blocks to add in typed array representation
 * @param address IPv6 string representation
 * @returns {number} Number of zero blocks to insert to make a valid IPv6 address
 */
function countZeroToAdd(address: string): number {
  if (address === "::") {
    return 8;
  }

  const index = address.indexOf("::");

  if (index === -1) {
    return 0;
  }

  const right = address.substring(0, index);
  const left = address.substring(index + 2);

  if (left[0] === ":") {
    throw new IncorrectAddressError({
      type: "too-many-shortcuts",
      address,
    });
  }

  if (left.indexOf("::") !== -1) {
    throw new IncorrectAddressError({
      type: "too-many-shortcuts",
      address,
    });
  }

  return 8 - (right.split(":").length + left.split(":").length);
}

/**
 * Parse IPv6 string to IPv6 Uint16Array
 * @param address IPv6 string representation
 * @param getArray if true, returns a number array (default: false)
 * @returns Uint16Array or number[] representation of the IPv6 address
 */
export function parseIPv6Address(address: string): Uint16Array;
export function parseIPv6Address(address: string, getArray: true): number[];
export function parseIPv6Address(
  address: string,
  getArray: boolean = false,
): Uint16Array | number[] {
  if (
    (address.match(/::/g) ?? []).length > 1 ||
    (address.includes("::") &&
      address.replaceAll("::", "").split(":").length >= 8) ||
    (!address.includes("::") && address.split(":").length !== 8)
  ) {
    throw new IncorrectAddressError({
      type: "incorrect-format",
      version: 6,
      address,
    });
  }

  let nbZeroToAdd = countZeroToAdd(address);
  const res = new Uint16Array(8);
  const parts: string[] = address.split(":");

  if (parts[0] === "") {
    parts.shift();
    nbZeroToAdd += 1;
  }

  const throwError = incorrectIPv6Item(address);

  let index = 0;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];

    if (part === "") {
      for (let j = 0; j < nbZeroToAdd; j++) {
        res[index++] = 0;
      }
    } else {
      const parsed = parseHex(part, Number, throwError);

      if (parsed < 0 || parsed > 65535) {
        throwError(parsed);
      }

      res[index++] = parsed;
    }
  }

  return getArray ? Array.from(res) : res;
}

function incorrectIPv6Item(address: string): (value: any) => never {
  return (value) => {
    throw new IncorrectAddressError({
      type: "incorrect-item",
      version: 6,
      item: value,
      address,
    });
  };
}

function incorrectIPv4Item(address: string): (value: any) => never {
  return (value) => {
    throw new IncorrectAddressError({
      type: "incorrect-item",
      version: 4,
      item: value,
      address,
    });
  };
}

/**
 * Parse IPv4 string to IPv4 Uint8Array
 * @param address IPv4 string
 * @param getArray if true, returns a number array (by default: false)
 * @returns Uint16Array or number[] representation of the IPv4 address
 */
export function parseIPv4Address(address: string): Uint8Array;
export function parseIPv4Address(address: string, getArray: true): number[];
export function parseIPv4Address(
  address: string,
  getArray: boolean = false,
): Uint8Array | number[] {
  const splittedAddress = address.split(".");
  if (splittedAddress.length != 4) {
    throw new IncorrectAddressError({
      type: "incorrect-format",
      version: 4,
      address,
    });
  }

  const throwError = incorrectIPv4Item(address);

  const res = new Uint8Array(4);
  for (let i = 0; i < splittedAddress.length; i++) {
    const nItem = parseInteger(splittedAddress[i], Number, throwError);

    if (nItem < 0 || nItem > 255) {
      throwError(nItem);
    }

    res[i] = nItem;
  }

  return getArray ? Array.from(res) : res;
}

function splitIP6ArpaString(string: string): string[] | null {
  const parts = string.split(".");

  if (parts.length !== 32) {
    return null;
  }

  return parts;
}

export function getIP6ArpaStringParts(string: string): string[] | null {
  if (string.endsWith(".ip6.arpa") && string.length === 72) {
    return splitIP6ArpaString(string.replace(".ip6.arpa", ""));
  }

  return null;
}

export function parseUrl<Version extends AddressVersions>(
  version: Version,
  url: string,
): ParseUrlResult {
  const regexp = version === 4 ? URL_IPv4_REGEXP : URL_IPv6_REGEXP;

  const matched = url.match(regexp);

  if (matched === null) {
    throw new URLError({
      type: "invalid-format",
      url,
    });
  }

  const address =
    version === 4
      ? matched[4]
      : matched[4].replace(URL_REGEXP_DELETE_HOOKS, "");
  const port = matched[5];
  const pathname = matched[6]?.substring(1);
  const search = matched[7]?.substring(1);
  const hash = matched[8]?.substring(1);

  return {
    protocol: matched[3],
    address,
    port: port ? Number(port.substring(1)) : undefined,
    pathname,
    search,
    hash,
  };
}

function invalidCidr(cidr: any): never {
  throw new ContextError({
    type: "invalid-cidr",
    cidr,
  });
}

/**
 * extract cidr and the address from a stringWithCidr representation
 * @param stringWithCidr ip with cidr reprensentation (for example: "192.168.1.0/24")
 * @returns {ExtractCidrFromStringResult} { address, cidr }
 */
export function extractCidrFromString(
  stringWithCidr: string,
): ExtractCidrFromStringResult {
  const splittedString = stringWithCidr.split("/");

  if (splittedString.length !== 2) {
    throw new ContextError({
      type: "invalid-string-with-cidr",
      value: stringWithCidr,
    });
  }

  const cidr = parseInteger(splittedString[1], Number, invalidCidr);

  return {
    address: splittedString[0],
    cidr,
  };
}

/**
 * Check if this address has a zone id
 * @param address address to check
 * @returns {[string,string] | null} [address,zoneId] or null
 */
export function hasZoneId(
  address: string,
): [string, string] | [string, undefined] {
  const idx = address.indexOf("%");
  if (idx === -1) return [address, undefined];

  const addressPart = address.substring(0, idx);
  const zonePart = address.substring(idx + 1);

  return [addressPart, zonePart];
}

export function createIPAddressFromString(
  address: string,
): IPv4Address | IPv6Address {
  const ip6type = getIPv6AddressStringType(address);
  if (ip6type !== null) {
    switch (ip6type) {
      case "ip6.arpa":
        return IPv6Address.fromIP6ArpaString(address);
      case "mapped":
        return IPv6Address.fromIPv4MappedString(address);
      case "normal":
        return IPv6Address.fromString(address);
    }
  }

  switch (getIPv4AddressStringType(address)) {
    case "in-addr.arpa":
      return IPv4Address.fromInAddrArpaString(address);
    case "normal":
      return IPv4Address.fromString(address);
    default:
      throw new Error();
  }
}

const checks: Map<NumberConstructors, (value: number | bigint) => boolean> =
  new Map();
checks.set(
  Number,
  (value: number | bigint) => !Number.isInteger(value) || Number.isNaN(value),
);
checks.set(BigInt, () => false);

function parse<T extends NumberConstructors>(
  regex: RegExp,
  string: string,
  numberConstructor: T,
  personalizedError: ParseThrowFunction<T>,
  prefix: string = "",
): NumberTypeForConstructor<T> {
  if (!regex.test(string)) {
    personalizedError(string);
  }

  let res: NumberTypeForConstructor<T>;

  try {
    res = numberConstructor(prefix + string) as NumberTypeForConstructor<T>;
  } catch {
    personalizedError(string);
  }

  if (checks.get(numberConstructor)(res)) {
    personalizedError(res);
  }

  return res;
}

export function parseInteger<T extends NumberConstructors>(
  string: string,
  numberConstructor: T,
  personalizedError: ParseThrowFunction<T> = (value) => {
    throw new Error(`"${value}" is not an integer`);
  },
): NumberTypeForConstructor<T> {
  return parse(INT_REGEX, string, numberConstructor, personalizedError);
}

export function parseHex<T extends NumberConstructors>(
  value: string,
  numberConstructor: T,
  personalizedError: ParseThrowFunction<T> = (value) => {
    throw new Error(`"${value}" is not an hexadecimal value`);
  },
): NumberTypeForConstructor<T> {
  return parse(HEX_REGEX, value, numberConstructor, personalizedError, "0x");
}

export function parseBinary<T extends NumberConstructors>(
  value: string,
  numberConstructor: T,
  personalizedError: ParseThrowFunction<T> = (value) => {
    throw new Error(`"${value}" is not a binary value`);
  },
): NumberTypeForConstructor<T> {
  return parse(BINARY_REGEX, value, numberConstructor, personalizedError, "0b");
}
