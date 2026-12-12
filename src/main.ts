export type { Address } from "./libs/address.ts";
export {
  ip,
  type IPAddress,
  IPv4Address,
  IPv6Address,
  isValidAddress,
} from "./libs/ipaddress/index.ts";
export {
  IPv4Submask,
  IPv6Submask,
  type Submask,
} from "./libs/submask/index.ts";
export {
  type Context,
  context,
  contextWithHosts,
  IPv4Context,
  IPv6Context,
} from "./libs/context/index.ts";
export {
  ContextError,
  IncorrectAddressError,
  NonImplementedStaticMethodError,
  URLError,
} from "./libs/error.ts";
export type { TunnelingMode } from "./libs/tunneling/index.ts";
export { Mapped } from "./libs/tunneling/mapped.ts";
export { SixToFour } from "./libs/tunneling/6to4.ts";
export { Teredo } from "./libs/tunneling/teredo.ts";
export { NAT64 } from "./libs/tunneling/nat64.ts";
export { TUNNELING_MODES } from "./libs/tunneling/object.ts";
export type { IPURL } from "./libs/ipurl.ts";
export type {
  AddressArrayForVersion,
  AddressKnownProperties,
  AddressOtherProperties,
  AddressVersions,
  AllAddressKnownProperties,
  CheckAddressFunction,
  ContextErrorDatas,
  IncorrectAddressErrorDatas,
  IPAddressTypeForVersion,
  IPv4AddressClasses,
  IPv6AddressKnownProperties,
  IPv6KnownProperties,
  IPv6SubmaskKnownProperties,
  NumberTypeForVersion,
  NumberTypes,
  SubmaskKnownProperties,
  SubmaskTypeForVersion,
  TunnelingModeParams4To6,
  TunnelingModes,
  TunnelingModesObject,
  TunnelingModeWithoutParams4To6,
  TunnelingModeWithParams4To6,
  URLErrorDatas,
  Valid,
} from "./libs/types/index.ts";

export type * from "./libs/types/containers.ts";

export { isIPv4, isIPv6 } from "./libs/functions/checkVersion.ts";
