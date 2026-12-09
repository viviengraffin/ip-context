import { notUint, orUint } from "../functions/operation.ts";
import { IPv4Address, IPv6Address } from "../ipaddress/index.ts";
import type {
  AddressVersions,
  IPAddressTypeForVersion,
  SubmaskTypeForVersion,
} from "../types/address.ts";

/**
 * Calculates the last address of a subnet given an address and a submask.
 *
 * @param version - IP version (4 or 6)
 * @param address - The base address of the subnet
 * @param submask - The submask of the subnet
 * @returns {Address} The last address of the subnet
 */
export function calculateLastAddress<T extends AddressVersions>(
  version: T,
  address: IPAddressTypeForVersion<T>,
  submask: SubmaskTypeForVersion<T>,
): IPAddressTypeForVersion<T> {
  /*
  return createAddress(
    version,
    or(version, address.array, not(version, submask.array)),
  ) as IPAddressTypeForVersion<T>;
  */

  switch (version) {
    case 4:
      return IPv4Address.fromUint(
        orUint<number>(
          address.toUint() as number,
          notUint<number>(submask.toUint() as number),
        ),
      ) as IPAddressTypeForVersion<T>;
    case 6:
      return IPv6Address.fromUint(
        orUint<bigint>(
          address.toUint() as bigint,
          notUint<bigint>(submask.toUint() as bigint),
        ),
      ) as IPAddressTypeForVersion<T>;
  }
}
