import type { IPv6Context } from "../context/index.ts";
import type { SixToFour } from "../tunneling/6to4.ts";
import type { Mapped } from "../tunneling/mapped.ts";
import type { NAT64 } from "../tunneling/nat64.ts";
import type { Teredo } from "../tunneling/teredo.ts";
import type { IPv4AddressContainer } from "./containers.ts";

/**
 * All tunneling classes with params for IPv4 -> IPv6
 */
export type TunnelingModeWithParams4To6 = typeof Teredo;
/**
 * All Tunneling method classes without params for IPv4 -> IPv6
 */
export type TunnelingModeWithoutParams4To6 = typeof Mapped | typeof SixToFour;
/**
 * Get the params for a tunneling method for IPv4 -> IPv6
 */
export type TunnelingModeParams4To6<
  TunnelingMode extends TunnelingModeWithParams4To6,
> = TunnelingMode extends typeof Teredo ? TeredoDatas : never;

export type TeredoDatas = {
  ipv4: IPv4AddressContainer;
  flags: number;
  port: number;
};

export type TunnelingPrefixObject = {
  prefix: number[] | Uint16Array;
  length: number;
};

export type TunnelingPrefix = string | TunnelingPrefixObject | IPv6Context;

/**
 * An object contains all tunneling methods for convert an IPv6 address to an IPv4 address or vice versa
 */
export type TunnelingModesObject = {
  MAPPED: typeof Mapped;
  SIX_TO_FOUR: typeof SixToFour;
  TEREDO: typeof Teredo;
  NAT64: typeof NAT64;
};

/**
 * Type representing the URL Errors
 */
export type URLErrorDatas =
  | {
      type: "invalid-port";
      port: number;
    }
  | {
      type: "invalid-format";
      url: string;
    };

/**
 * Type representing all Tunneling method classes
 */
export type TunnelingModes = typeof Mapped | typeof SixToFour | typeof Teredo;
