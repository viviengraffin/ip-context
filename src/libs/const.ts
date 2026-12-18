import { createSubmaskArrays } from "./functions/buildConsts.ts";
import type {
  AddressArrays,
  AddressVersionDefinition,
  AddressVersions,
  IPv4AddressClasses,
} from "./types/address.ts";

/**
 * Definition of IP address versions and their properties.
 * Contains configuration for both IPv4 and IPv6 address formats.
 *
 * @constant {Record<AddressVersions, AddressVersionDefinition>}
 */
export const ADDRESS_VERSIONS = {
  4: {
    arrayLength: 4,
    bitsByItem: 8,
    itemMax: 255,
    totalBits: 32,
    uintLimit: 4_294_967_295,
    arrayConstructor: Uint8Array,
    numberConstructor: Number,
    maxHosts: 4_294_967_296,
  },
  6: {
    arrayLength: 8,
    bitsByItem: 16,
    itemMax: 65535,
    totalBits: 128,
    uintLimit: 340_282_366_920_938_463_463_374_607_431_768_211_455n,
    arrayConstructor: Uint16Array,
    numberConstructor: BigInt,
    maxHosts: 340_282_366_920_938_463_463_374_607_431_768_211_456n,
  },
} as const satisfies Record<AddressVersions, AddressVersionDefinition>;

/**
 * List of possible block values for valid submasks.
 * Contains valid values for both IPv4 and IPv6 submasks.
 *
 * @constant {Record<AddressVersions, AddressArrays>}
 */
export const SUBMASK_POSSIBLE_BLOCKS = {
  4: new Uint8Array([0, 128, 192, 224, 240, 248, 252, 254, 255]),
  6: new Uint16Array([
    0, 0x8000, 0xc000, 0xe000, 0xf000, 0xf800, 0xfc00, 0xfe00, 0xff00, 0xff80,
    0xffc0, 0xffe0, 0xfff0, 0xfff8, 0xfffc, 0xfffe, 0xffff,
  ]),
} as const as Record<AddressVersions, AddressArrays>;

/**
 * Cache of precomputed CIDR to subnet mask mappings.
 * Contains common CIDR values for both IPv4 and IPv6.
 *
 * @constant {Record<AddressVersions,Array<AddressArrays>>}
 */
export const CIDR_TO_MASK = {
  4: createSubmaskArrays(4),
  6: createSubmaskArrays(6),
} as const satisfies Record<AddressVersions, Array<AddressArrays>>;

/**
 * Regexp of forbidden chars for IP address string
 *
 * @constant {Record<AddressVersions,RegExp>}
 */
export const FORBIDDEN_CHARS = {
  4: /[-+^*:/]/,
  6: /[-+^*./g-zG-Z]/,
} as const satisfies Record<AddressVersions, RegExp>;

export const IPv4_CLASS_TO_SUBMASK = {
  A: CIDR_TO_MASK[4][8],
  B: CIDR_TO_MASK[4][16],
  C: CIDR_TO_MASK[4][24],
} as const satisfies Record<Exclude<IPv4AddressClasses, "D" | "E">, Uint8Array>;

const URL_REGEXP_QUERY_HASH_COMMON = "[a-z0-9-._~%!$&'()*+,;=:@\\?/]+";
const URL_REGEXP_PROTOCOL_PART = "(([a-z]+):\\/\\/)?";
const URL_REGEXP_IPv4_PART = "([0-9.]+)";
const URL_REGEXP_IPv6_PART =
  "(\\[[0-9a-f:]+\\]|::ffff:[0-9.]+|[0-9a-f.]+.ip6.arpa)";
const URL_REGEXP_PORT_PART = "(:[0-9]+)?";
const URL_REGEXP_PATHNAME_PART = "(/[a-z0-9-./]+)?";
const URL_REGEXP_QUERY_PART = `(\\?${URL_REGEXP_QUERY_HASH_COMMON})?`;
const URL_REGEXP_HASH_PART = `(\\#${URL_REGEXP_QUERY_HASH_COMMON})?`;
export const URL_REGEXP_DELETE_HOOKS = /[\[\]]/g;

export const URL_IPv4_REGEXP = new RegExp(
  `^(${URL_REGEXP_PROTOCOL_PART}${URL_REGEXP_IPv4_PART}${URL_REGEXP_PORT_PART}${URL_REGEXP_PATHNAME_PART}${URL_REGEXP_QUERY_PART}${URL_REGEXP_HASH_PART})$`,
);
export const URL_IPv6_REGEXP = new RegExp(
  `^(${URL_REGEXP_PROTOCOL_PART}${URL_REGEXP_IPv6_PART}${URL_REGEXP_PORT_PART}${URL_REGEXP_PATHNAME_PART}${URL_REGEXP_QUERY_PART}${URL_REGEXP_HASH_PART})$`,
);

export const IPv4_ITEM_REGEX = /^[0-9]+$/;
export const IPv6_ITEM_REGEX = /^[0-9a-fA-F]+$/;
export const INT_REGEX = /^[0-9]+$/;
export const HEX_REGEX = /^[0-9a-fA-F]+$/;
export const BINARY_REGEX = /^[0-1]+$/;
