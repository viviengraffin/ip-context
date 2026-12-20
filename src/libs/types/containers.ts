import type {
  AddressArrayForVersion,
  AddressVersions,
  IPAddressTypeForVersion,
  NumberTypeForVersion,
  SubmaskForVersion,
} from "./address.ts";

export type Container<
  Version extends AddressVersions,
  Submask extends boolean,
> =
  | string
  | number[]
  | AddressArrayForVersion<Version>
  | bigint
  | (Submask extends true
      ? number | SubmaskForVersion<Version>
      : NumberTypeForVersion<Version> | IPAddressTypeForVersion<Version>);

export type IPv4AddressContainer = Container<4, false>;

export type IPv4SubmaskContainer = Container<4, true>;

export type IPv6AddressContainer = Container<6, false>;

export type IPv6SubmaskContainer = Container<6, true>;

export type SubmaskContainerForVersion<Version extends AddressVersions> =
  Version extends 4 ? IPv4SubmaskContainer : IPv6SubmaskContainer;

export type AddressContainerForVersion<Version extends AddressVersions> =
  Version extends 4 ? IPv4AddressContainer : IPv6AddressContainer;
