import { NonImplementedStaticMethodError } from "../error.ts";
import { IPv4Address, IPv6Address } from "../ipaddress/index.ts";

/**
 * Abstract base class for IPv4/IPv6 conversion modes.
 * Provides static methods to check validity and perform conversions.
 */
export abstract class TunnelingMode {
  /**
   * Checks if the given IPv6 address is valid for this conversion mode.
   *
   * @param ipv6 - IPv6 address as Uint16Array
   * @param params - Optional parameters for the conversion
   * @returns {boolean} True if valid, false otherwise
   */
  static isValid(_ipv6: IPv6Address, ..._otherArgs: unknown[]): boolean {
    throw new NonImplementedStaticMethodError();
  }

  /**
   * Converts the given IPv6 address to an IPv4 address.
   *
   * @param ipv6 - IPv6 address as Uint16Array
   * @param params - Optional parameters for the conversion
   * @returns {IPv4Address} New IPv4Address instance
   */
  static toIPv4(_ipv6: IPv6Address, ..._otherArgs: unknown[]): IPv4Address {
    throw new NonImplementedStaticMethodError();
  }

  /**
   * Converts the given IPv4 address to an IPv6 address.
   *
   * @param _ipv4 - IPv4 address as Uint8Array
   * @param _params - Optional parameters for the conversion
   * @returns {IPv6Address} New IPv6Address instance
   */
  static toIPv6(_ipv4: IPv4Address, ..._otherArgs: unknown[]): IPv6Address {
    throw new NonImplementedStaticMethodError();
  }
}
