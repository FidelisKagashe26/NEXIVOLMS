import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { getClientFormFieldsConfig } from "../api";
import type {
  ClientFormFieldsConfigDTO,
  ClientFieldMode,
  ClientFieldPolicy,
} from "../types";

function resolveFieldPolicy(
  entry: ClientFieldMode | ClientFieldPolicy | undefined,
): { enabled: boolean; required: boolean } {
  if (!entry) return { enabled: true, required: false };

  if (typeof entry === "string") {
    if (entry === "OFF" || entry === "HIDDEN") return { enabled: false, required: false };
    if (entry === "OPTIONAL") return { enabled: true, required: false };
    return { enabled: true, required: true }; // ON
  }

  return { enabled: !!entry.enabled, required: !!entry.required };
}

export function useClientFieldVisibility() {
  const query = useQuery<ClientFormFieldsConfigDTO>({
    queryKey: ["client-form-config"],
    queryFn: getClientFormFieldsConfig,
    staleTime: 5 * 60 * 1000,
  });

  const fieldsConfig = query.data?.fields_config;

  const getPolicy = React.useCallback(
    (key: string) => resolveFieldPolicy(fieldsConfig ? fieldsConfig[key] : undefined),
    [fieldsConfig],
  );

  const isOn = React.useCallback((key: string) => getPolicy(key).enabled, [getPolicy]);
  const isRequired = React.useCallback((key: string) => getPolicy(key).required, [getPolicy]);

  return { isOn, isRequired, getPolicy, config: query.data, query };
}
