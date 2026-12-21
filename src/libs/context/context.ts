import { ADDRESS_VERSIONS } from "../const.ts";
import { memoize } from "../decorators/memoize.ts";
import { ContextError, NonImplementedStaticMethodError } from "../error.ts";
import { prevAddressInContext } from "../functions/buildAddresses.ts";
import { createAddress, createAddressFromUint } from "../functions/common.ts";
import { getIPv4Address, getIPv6Address } from "../functions/containers.ts";
import { and, andUint } from "../functions/operation.ts";
import { toUint } from "../functions/uint.ts";
import type {
  AddressArrayForVersion,
  AddressVersions,
  ContextTypeForVersion,
  IPAddressTypeForVersion,
  NumberTypeForVersion,
  SubmaskTypeForVersion,
} from "../types/address.ts";
import type {
  AddressContainerForVersion,
  IPv4AddressContainer,
  IPv6AddressContainer,
  SubmaskContainerForVersion,
} from "../types/containers.ts";

/**
 * Abstract class representing an IP context (subnet).
 * Provides methods to calculate network, first/last host, and check inclusion.
 */
export abstract class Context<Version extends AddressVersions> {
  protected _network?: IPAddressTypeForVersion<Version>;
  protected _firstHost?: IPAddressTypeForVersion<Version>;
  protected _lastHost?: IPAddressTypeForVersion<Version>;

  /**
   * Creates a new Context instance from a string with CIDR notation.
   *
   * @param _string - String in format "address/cidr" (for example:. "192.168.1.0/24")
   * @returns {Context} New Context instance
   * @throws {Error} If not implemented by subclass
   *
   * @deprecated Replaced by fromString
   */
  static fromStringWithCidr(_string: string): Context<AddressVersions> {
    throw new NonImplementedStaticMethodError();
  }

  /**
   * Creates a new Context instance from a string with CIDR notation.
   *
   * @param _string - String in format "address/cidr" (for example:. "192.168.1.0/24")
   * @returns {Context} New Context instance
   * @throws {Error} If not implemented by subclass
   */
  static fromString(_string: string): Context<AddressVersions> {
    throw new NonImplementedStaticMethodError();
  }

  /**
   * Creates a new Context instance.
   *
   * @param address - The base address of the subnet
   * @param submask - The submask of the subnet
   * @throws {ContextError} If address and submask versions do not match
   */
  constructor(
    public address: IPAddressTypeForVersion<Version>,
    public submask: SubmaskTypeForVersion<Version>,
  ) {
    if (address.version !== submask.version) {
      throw new ContextError({
        type: "different-ip-versions",
        addresses: [address.toString(), submask.toString()],
      });
    }
  }

  /**
   * Gets the network address of this subnet.
   *
   * @returns {AddressType} The network address
   */
  @memoize("_network")
  get network(): IPAddressTypeForVersion<Version> {
    return createAddress(
      this.address.version,
      and(this.address.version, this.address.array, this.submask.array),
    ) as IPAddressTypeForVersion<Version>;
  }

  /**
   * Gets the first host address of this subnet.
   *
   * @returns {AddressType} The first host address
   */
  @memoize("_firstHost")
  get firstHost(): IPAddressTypeForVersion<Version> {
    const { totalBits } = ADDRESS_VERSIONS[this.address.version];

    if (this.cidr === totalBits || this.cidr === totalBits - 1) {
      return this.network;
    } else {
      return createAddressFromUint(
        this.address.version,
        // @ts-expect-error
        this.network.toUint() + toUint(this.address.version, 1),
      ) as IPAddressTypeForVersion<Version>;
    }
  }

  /**
   * Gets the last host address of this subnet.
   *
   * @returns {IPAddressTypeForVersion<Version>} The last host address
   */
  abstract get lastHost(): IPAddressTypeForVersion<Version>;

  /**
   * Gets the number of available hosts in this subnet.
   *
   * @returns {NumberTypeForVersion<Version>} Number of available hosts
   */
  get hosts(): NumberTypeForVersion<Version> {
    return this.submask.hosts as NumberTypeForVersion<Version>;
  }

  /**
   * Gets the CIDR value of this subnet.
   *
   * @returns {number} The CIDR value
   */
  get cidr(): number {
    return this.submask.cidr;
  }

  /**
   * Gets the size of this subnet
   *
   * @return {NumberTypes} The size of this subnet
   */
  get size(): NumberTypeForVersion<Version> {
    return this.submask.size as NumberTypeForVersion<Version>;
  }

  /**
   * Checks if the given address is an available host in this subnet.
   *
   * @param address - Address to check (as Address or string)
   * @returns {boolean} True if the address is an available host, false otherwise
   */
  isHost(address: AddressContainerForVersion<Version>): boolean {
    const cAddress =
      this.address.version === 4
        ? getIPv4Address(address as IPv4AddressContainer)
        : getIPv6Address(address as IPv6AddressContainer);

    return (
      cAddress.toUint() >= this.firstHost.toUint() &&
      cAddress.toUint() <= this.lastHost.toUint()
    );
  }

  /**
   * Checks if the given address is included in this subnet.
   * @param address - Address to check (as Address or string)
   * @returns {boolean} True if the address is included in this subnet, false otherwise
   */
  includes(address: AddressContainerForVersion<Version>): boolean {
    const { arrayLength } = ADDRESS_VERSIONS[this.address.version];
    const cAddress =
      this.address.version === 4
        ? getIPv4Address(address as IPv4AddressContainer)
        : getIPv6Address(address as IPv6AddressContainer);

    for (let i = 0; i < arrayLength; i++) {
      if (
        andUint(cAddress.array[i], this.submask.array[i]) !==
        this.network.array[i]
      ) {
        return false;
      }
    }

    return true;
  }

  abstract next(): ContextTypeForVersion<Version>;
  abstract next(cidr: number): ContextTypeForVersion<Version>;
  abstract next(bigint: bigint): ContextTypeForVersion<Version>;
  abstract next(submask: string): ContextTypeForVersion<Version>;
  abstract next(
    submask: SubmaskTypeForVersion<Version>,
  ): ContextTypeForVersion<Version>;
  abstract next(
    array: number[] | AddressArrayForVersion<Version>,
  ): ContextTypeForVersion<Version>;
  abstract next(
    arg?: SubmaskContainerForVersion<Version>,
  ): ContextTypeForVersion<Version>;

  abstract nextAddress(host?: boolean): this;

  /**
   * Get the previous address in this context
   *
   * @param host - The previous address must be an addressable address
   * @returns this
   */
  prevAddress(host: boolean = false): this {
    // @ts-expect-error
    this.address = prevAddressInContext(
      this.address.version,
      this.address,
      host ? this.firstHost : this.network,
    );

    return this;
  }

  abstract prev(): ContextTypeForVersion<Version>;
  abstract prev(cidr: number): ContextTypeForVersion<Version>;
  abstract prev(bigint: bigint): ContextTypeForVersion<Version>;
  abstract prev(submask: string): ContextTypeForVersion<Version>;
  abstract prev(
    submask: SubmaskTypeForVersion<Version>,
  ): ContextTypeForVersion<Version>;
  abstract prev(
    array: number[] | AddressArrayForVersion<Version>,
  ): ContextTypeForVersion<Version>;
  abstract prev(
    arg?: SubmaskContainerForVersion<Version>,
  ): ContextTypeForVersion<Version>;
}
