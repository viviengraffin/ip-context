import { memoize } from "../decorators/memoize.ts";
import { nextAddressInContext } from "../functions/buildAddresses.ts";
import { next, prev } from "../functions/buildContexts.ts";
import { getIPv6Submask } from "../functions/containers.ts";
import { extractCidrFromString } from "../functions/parsing.ts";
import { IPv6Address } from "../ipaddress/index.ts";
import { generateSubmaskFromHosts } from "../submask/functions.ts";
import { IPv6Submask } from "../submask/index.ts";
import type { IPv6SubmaskContainer } from "../types/containers.ts";
import { Context } from "./context.ts";
import { calculateLastAddress } from "./functions.ts";

/**
 * Class representing an IPv6 subnet context.
 * Provides methods to calculate network, first/last host, and check inclusion.
 */
export class IPv6Context extends Context<6> {
  /**
   * Creates an IPv4Context from a string with CIDR notation.
   *
   * @param string - String in format "address/cidr" (for example: "2001:db8::1/24")
   * @returns {IPv6Context} New IPv6Context instance
   *
   * @deprecated Replaced by fromString
   */
  static override fromStringWithCidr(string: string): IPv6Context {
    return this.fromString(string);
  }

  /**
   * Creates an IPv4Context from a string with CIDR notation.
   *
   * @param string - String in format "address/cidr" (for example: "2001:db8::1/24")
   * @returns {IPv6Context} New IPv6Context instance
   */
  static override fromString(string: string): IPv6Context {
    const { address: sAddress, cidr } = extractCidrFromString(string);
    const address = IPv6Address.fromString(sAddress);
    const submask = IPv6Submask.fromCidr(cidr);
    return new IPv6Context(address, submask);
  }

  /**
   * Gets the last host address of this subnet.
   *
   * @returns {IPv6Address} The last host address
   */
  @memoize("_lastHost")
  override get lastHost(): IPv6Address {
    return calculateLastAddress(6, this.address, this.submask);
  }

  /**
   * Returns the next IPv6 subnet in sequence.
   *
   * The next subnet is calculated using the current subnet mask unless
   * a different subnet mask is provided.
   *
   * @returns The next IPv6 context using the current subnet mask.
   */
  next(): IPv6Context;
  /**
   * Returns the next IPv6 subnet in sequence using the specified CIDR prefix length.
   *
   * @param cidr - The CIDR prefix length to use.
   * @returns The next IPv6 context.
   */
  next(cidr: number): IPv6Context;
  /**
   * Returns the next IPv6 subnet in sequence using the bigint representation
   * 
   * @param bigint - The subnet mask in bigint representation
   * @returns The next IPv6 context.
   */
  next(bigint: bigint): IPv6Context
  /**
   * Returns the next IPv6 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask in string notation.
   * @returns The next IPv6 context.
   */
  next(submask: string): IPv6Context;
  /**
   * Returns the next IPv6 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask represented as an array of 16-bit values.
   * @returns The next IPv6 context.
   */
  next(submask: number[] | Uint16Array): IPv6Context;
  next(arg?: IPv6SubmaskContainer): IPv6Context {
    return next(
      6,
      IPv6Context,
      this,
      this.lastHost,
      arg !== undefined ? getIPv6Submask(arg) : this.submask,
    );
  }

  /**
   * Returns the next IPv6 subnet in sequence, using a subnet mask calculated
   * to accommodate the specified number of hosts.
   *
   * @param hosts - The minimum number of hosts the subnet must support.
   * @returns The next IPv6 context with a subnet mask sized for the specified number of hosts.
   */
  nextWithHosts(hosts: bigint): IPv6Context {
    const { submask } = generateSubmaskFromHosts(6, hosts);
    return next(6, IPv6Context, this, this.lastHost, new IPv6Submask(submask));
  }

  /**
   * Get the next address in this context
   *
   * @returns this
   */
  nextAddress(): this {
    this.address = nextAddressInContext(6, this.address, this.lastHost);

    return this;
  }

  /**
   * Returns the previous IPv6 subnet in sequence.
   *
   * The previous subnet is calculated using the current subnet mask unless
   * a different subnet mask is provided.
   *
   * @returns The previous IPv6 context using the current subnet mask.
   */
  prev(): IPv6Context;
  /**
   * Returns the previous IPv6 subnet in sequence using the specified CIDR prefix length.
   *
   * @param cidr - The CIDR prefix length to use.
   * @returns The previous IPv6 context.
   */
  prev(cidr: number): IPv6Context;
  /**
   * Returns the previous IPv6 subnet in sequence using the specified subnet mask in bigint representation
   * 
   * @param bigint - The subnet mask in bigint representation
   * @returns The previous IPv6 context
   */
  prev(bigint: bigint): IPv6Context;
  /**
   * Returns the previous IPv6 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask in string notation.
   * @returns The previous IPv6 context.
   */
  prev(submask: string): IPv6Context;
  /**
   * Returns the previous IPv6 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask represented as an array of 16-bit values.
   * @returns The previous IPv6 context.
   */
  prev(submask: number[] | Uint16Array): IPv6Context;
  prev(arg?: IPv6SubmaskContainer): IPv6Context {
    return prev(
      6,
      IPv6Context,
      this,
      this.network,
      arg !== undefined ? getIPv6Submask(arg) : this.submask,
    );
  }

  /**
   * Returns the previous IPv6 subnet in sequence, using a subnet mask calculated
   * to accommodate the specified number of hosts.
   *
   * @param hosts - The minimum number of hosts the subnet must support.
   * @returns The previous IPv6 context with a subnet mask sized for the specified number of hosts.
   */
  prevWithHosts(hosts: bigint): IPv6Context {
    const { submask } = generateSubmaskFromHosts(6, hosts);
    return prev(6, IPv6Context, this, this.network, new IPv6Submask(submask));
  }
}
