import type { IPv6Context } from "../context/index.ts";
import type { AddressContainers, AddressVersions } from "./address.ts";
import type { NumberTypes } from "./common.ts";

/**
 * Data structure for IncorrectAddressError.
 * Represents different types of address validation errors.
 */
export type IncorrectAddressErrorDatas =
  | {
      type: "incorrect-item";
      version: AddressVersions;
      item: number;
      address: AddressContainers;
    }
  | {
      type: "incorrect-format";
      version: AddressVersions;
      address: AddressContainers;
    }
  | {
      type: "too-many-shortcuts";
      address: AddressContainers;
    }
  | {
      type: "has-one-after-zero";
      version: AddressVersions;
      address: AddressContainers;
    }
  | {
      type: "invalid-ipv6-tunneling";
      method: string;
      address: AddressContainers;
    }
  | {
      type: "not-a-ipv6-tunneling";
      address: string;
    }
  | {
      type: "ipv6-tunneling-mode-not-defined";
      address: AddressContainers;
    }
  | {
      type: "incorrect-zone-id";
      zoneId: string;
    }
  | {
      type: "teredo-incorrect-flags";
      flags: number;
    }
  | {
      type: "teredo-incorrect-port";
      port: number;
    }
  | {
      type: "incorrect-binary-string";
      version: AddressVersions;
      value: string;
    }
  | {
      type: "invalid-uint";
      version: AddressVersions;
      value: bigint | number;
    }
  | {
      type: "nat64-invalid-cidr";
      cidr: number;
    }
  | {
      type: "invalid-prefix";
      method: MethodName;
      prefix: IPv6Context;
    }
  | {
      type: "invalid-type";
      expected: "IPv4Address" | "IPv6Address";
      variable: any;
    };

export type MethodName = "nat64";

/**
 * Data structure for ContextError.
 * Represents different types of context/usage errors.
 */
export type ContextErrorDatas =
  | {
      type: "different-ip-versions";
      addresses: AddressContainers[];
    }
  | {
      type: "invalid-cidr";
      cidr: number;
    }
  | {
      type: "ipv4-class-does-not-submask";
      address: AddressContainers;
    }
  | {
      type: "unknown-ip-version";
      params: [string, undefined] | [string, string];
    }
  | {
      type: "invalid-string-with-cidr";
      value: string;
    }
  | {
      type: "invalid-hosts-number";
      value: NumberTypes;
    }
  | {
      type: "unexpected-arg";
      arg: any;
    }
  | {
      type: "impossible-next-or-prev";
      version: AddressVersions;
      limit: AddressContainers;
      value: AddressContainers;
    };
