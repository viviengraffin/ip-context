import { Address } from "../address.ts";
import { ADDRESS_VERSIONS, SUBMASK_POSSIBLE_BLOCKS } from "../const.ts";
import { NonImplementedStaticMethodError } from "../error.ts";
import { isCorrectSubmask } from "../functions/check.ts";
import { memoize } from "../decorators/memoize.ts";
import type {
  AddressArrayForVersion,
  AddressVersions,
  IPAddressTypeForVersion,
  NumberTypeForVersion,
} from "../types/address.ts";
import type { NumberTypes } from "../types/common.ts";
import type {
  AddressOtherProperties,
  IPv6SubmaskKnownProperties,
  SubmaskKnownProperties,
} from "../types/otherProperties.ts";
import { getHostsFromSizeAndCidr, getSizeFromCidr } from "./functions.ts";
import { notUint } from "../functions/operation.ts";
import { IPv4Address, IPv6Address } from "../ipaddress/index.ts";

/**
 * Abstract class representing an IP submask.
 * Provides methods to create, validate, and manipulate subnets.
 */
export abstract class Submask<
  Version extends AddressVersions = AddressVersions,
> extends Address<Version> {
  static fromCidr(_cidr: number): Submask {
    throw new NonImplementedStaticMethodError();
  }

  static fromHosts(_hosts: NumberTypes): Submask {
    throw new NonImplementedStaticMethodError();
  }

  protected _cidr?: number;
  protected _size?: NumberTypeForVersion<Version>;
  protected _hosts?: NumberTypeForVersion<Version>;

  constructor(
    version: Version,
    items: number[] | AddressArrayForVersion<Version>,
    otherProperties: AddressOtherProperties<
      SubmaskKnownProperties<number> | IPv6SubmaskKnownProperties
    > = {},
  ) {
    super(version, items, isCorrectSubmask, otherProperties);

    if (otherProperties.knownProperties !== undefined) {
      if (otherProperties.knownProperties._cidr !== undefined) {
        this._cidr = otherProperties.knownProperties._cidr;
      }
      if (otherProperties.knownProperties._size !== undefined) {
        this._size = otherProperties.knownProperties
          ._size as NumberTypeForVersion<Version>;
      }
      if (otherProperties.knownProperties._hosts !== undefined) {
        this._hosts = otherProperties.knownProperties
          ._hosts as NumberTypeForVersion<Version>;
      }
    }
  }

  /**
   * Get the cidr of this submask
   */
  @memoize("_cidr")
  get cidr(): number {
    const possibleBlocks = SUBMASK_POSSIBLE_BLOCKS[this.version];
    let value = 0;

    for (let i = 0; i < this._array.length; i++) {
      const bitsToAdd = possibleBlocks.indexOf(this._array[i]);
      if (bitsToAdd === 0) {
        break;
      }
      value += bitsToAdd;
    }

    return value;
  }

  /**
   * Get the network size with this submask
   *
   * @returns {NumberTypeForVersion<Version>}
   */
  @memoize("_size")
  get size(): NumberTypeForVersion<Version> {
    return getSizeFromCidr(this.version, this.cidr);
  }

  /**
   * Get the network hosts number with this submask
   */
  @memoize("_hosts")
  get hosts(): NumberTypeForVersion<Version> {
    return getHostsFromSizeAndCidr(this.version, this.size, this.cidr);
  }

  override toString(): string {
    throw new NonImplementedStaticMethodError();
  }

  @memoize()
  toWildcard(): IPAddressTypeForVersion<Version> {
    const { arrayConstructor, arrayLength } = ADDRESS_VERSIONS[this.version];

    const wildcardArray = new arrayConstructor(arrayLength);

    for (let i = 0; i < arrayLength; i++) {
      wildcardArray[i] = notUint(this._array[i]);
    }

    return this.version === 4
      ? (new IPv4Address(
          wildcardArray as Uint8Array,
        ) as IPAddressTypeForVersion<Version>)
      : (new IPv6Address(
          wildcardArray as Uint16Array,
        ) as IPAddressTypeForVersion<Version>);
  }
}
