import { ADDRESS_VERSIONS } from "../const.ts";
import { memoize } from "../decorators/memoize.ts";
import { nextAddressInContext } from "../functions/buildAddresses.ts";
import { next, prev } from "../functions/buildContexts.ts";
import { getIPv4Address, getIPv4Submask } from "../functions/containers.ts";
import { extractCidrFromString } from "../functions/parsing.ts";
import { IPv4Address } from "../ipaddress/index.ts";
import { IPv4Submask } from "../submask/index.ts";
import type { IPv4AddressClasses } from "../types/address.ts";
import type {
  IPv4AddressContainer,
  IPv4SubmaskContainer,
} from "../types/containers.ts";
import { Context } from "./context.ts";
import { calculateLastAddress } from "./functions.ts";

/**
 * Class representing an IPv4 subnet context.
 * Provides methods to calculate network, broadcast, first/last host, and check inclusion.
 */
export class IPv4Context extends Context<4> {
  /**
   * Creates an IPv4Context from an address and its class (A, B, C).
   *
   * @param address - IPv4 address, string, number, bigint or array representation
   * @returns {IPv4Context | null} New IPv4Context instance, or null if class is invalid
   */
  static fromClass(address: IPv4AddressContainer): IPv4Context | null {
    const cAddress = getIPv4Address(address);
    const mask = IPv4Submask.fromClass(cAddress.class);

    if (mask === null) {
      return null;
    }

    return new IPv4Context(cAddress, mask);
  }

  /**
   * Creates an IPv4Context from a string with CIDR notation.
   *
   * @param string - String in format "address/cidr" (for example: "192.168.1.0/24")
   * @returns {IPv4Context} New IPv4Context instance
   *
   * @deprecated Replaced by fromString
   */
  static override fromStringWithCidr(string: string): IPv4Context {
    return this.fromString(string);
  }

  /**
   * Creates an IPv4Context from a string with CIDR notation.
   *
   * @param string - String in format "address/cidr" (for example: "192.168.1.0/24")
   * @returns {IPv4Context} New IPv4Context instance
   */
  static override fromString(string: string): IPv4Context {
    const { address: sAddress, cidr } = extractCidrFromString(string);
    const address = IPv4Address.fromString(sAddress);
    const submask = IPv4Submask.fromCidr(cidr);
    return new IPv4Context(address, submask);
  }

  protected _broadcast?: IPv4Address;

  /**
   * Gets the address class (A, B, C) of this subnet.
   *
   * @returns {IPv4AddressClasses} The address class
   */
  get class(): IPv4AddressClasses {
    return this.network.class;
  }

  /**
   * Gets the broadcast address of this subnet.
   *
   * @returns {IPv4Address} The broadcast address
   */
  @memoize("_broadcast")
  get broadcast(): IPv4Address {
    return calculateLastAddress(4, this.address, this.submask);
  }

  /**
   * Gets the last host address of this subnet.
   *
   * @returns {IPv4Address} The last host address
   */
  @memoize("_lastHost")
  override get lastHost(): IPv4Address {
    const { totalBits } = ADDRESS_VERSIONS[this.address.version];

    if (this.cidr === totalBits) {
      return this.address;
    } else if (this.cidr === totalBits - 1) {
      return this.broadcast;
    } else {
      return IPv4Address.fromUint(this.broadcast.toUint() - 1);
    }
  }

  /**
   * Returns the next IPv4 subnet in sequence.
   *
   * The next subnet is calculated using the current subnet mask unless
   * a different subnet mask is provided.
   *
   * @returns The next IPv4 context using the current subnet mask.
   */
  next(): IPv4Context;
  /**
   * Returns the next IPv4 subnet in sequence using the specified CIDR prefix length.
   *
   * @param cidr - The CIDR prefix length to use.
   * @returns The next IPv4 context.
   */
  next(cidr: number): IPv4Context;
  /**
   * Returns the next IPv4 subnet in sequence using the bigint representation.
   *
   * @param bigint - The subnet mask in bigint representation
   * @returns The next IPv4 context.
   */
  next(bigint: bigint): IPv4Context;
  /**
   * Returns the next IPv4 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The IPv4 subnet mask.
   * @returns The next IPv4 context.
   */
  next(submask: IPv4Submask): IPv4Context;
  /**
   * Returns the next IPv4 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask represented as an array of 8-bit values.
   * @returns The next IPv4 context.
   */
  next(submask: number[] | Uint8Array): IPv4Context;
  /**
   * Returns the next IPv4 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask in string notation.
   * @returns The next IPv4 context.
   */
  next(submask: string): IPv4Context;
  next(arg?: IPv4SubmaskContainer): IPv4Context {
    return next(
      4,
      IPv4Context,
      this,
      this.broadcast,
      arg !== undefined ? getIPv4Submask(arg) : this.submask,
    );
  }

  /**
   * Returns the next IPv4 subnet in sequence, using a subnet mask calculated
   * to accommodate the specified number of hosts.
   *
   * @param hosts - The minimum number of hosts the subnet must support.
   * @returns The next IPv4 context with a subnet mask sized for the specified number of hosts.
   */
  nextWithHosts(hosts: number): IPv4Context {
    return next(
      4,
      IPv4Context,
      this,
      this.broadcast,
      IPv4Submask.fromHosts(hosts),
    );
  }

  /**
   * Get the next address in this context
   *
   * @param host - The target address must be an addressable address
   * @returns this
   */
  nextAddress(host: boolean = false): this {
    this.address = nextAddressInContext(
      4,
      this.address,
      host ? this.lastHost : this.broadcast,
    );

    return this;
  }

  /**
   * Returns the previous IPv4 subnet in sequence.
   *
   * The previous subnet is calculated using the current subnet mask unless
   * a different subnet mask is provided.
   *
   * @returns The previous IPv4 context using the current subnet mask.
   */
  prev(): IPv4Context;
  /**
   * Returns the previous IPv4 subnet in sequence using the specified CIDR prefix length.
   *
   * @param cidr - The CIDR prefix length to use.
   * @returns The previous IPv4 context.
   */
  prev(cidr: number): IPv4Context;
  /**
   * Returns the previous IPv4 subnet in sequence using the specified subnet mask in bigint representation
   *
   * @param bigint - The subnet mask in bigint representation
   * @returns The previous IPv4 context.
   */
  prev(bigint: bigint): IPv4Context;
  /**
   * Returns the previous IPv4 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The IPv4 subnet mask.
   * @returns The previous IPv4 context.
   */
  prev(submask: IPv4Submask): IPv4Context;
  /**
   * Returns the previous IPv4 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask in string notation.
   * @returns The previous IPv4 context.
   */
  prev(submask: string): IPv4Context;
  /**
   * Returns the previous IPv4 subnet in sequence using the specified subnet mask.
   *
   * @param submask - The subnet mask represented as an array of 8-bit values.
   * @returns The previous IPv4 context.
   */
  prev(submask: number[] | Uint8Array): IPv4Context;
  prev(arg?: IPv4SubmaskContainer): IPv4Context {
    return prev(
      4,
      IPv4Context,
      this,
      this.network,
      arg !== undefined ? getIPv4Submask(arg) : this.submask,
    );
  }

  /**
   * Returns the previous IPv4 subnet in sequence, using a subnet mask calculated
   * to accommodate the specified number of hosts.
   *
   * @param hosts - The minimum number of hosts the subnet must support.
   * @returns The previous IPv4 context with a subnet mask sized for the specified number of hosts.
   */
  prevWithHosts(hosts: number): IPv4Context {
    return prev(
      4,
      IPv4Context,
      this,
      this.network,
      IPv4Submask.fromHosts(hosts),
    );
  }
}
