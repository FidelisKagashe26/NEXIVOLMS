import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { listBranches } from "../../branches/api";
import type { BranchDTO } from "../../branches/types";
import type { ClientCreate, Gender } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { useClientFieldVisibility } from "./useClientFieldVisibility";

type Props = {
  value: ClientCreate;
  onChange(next: ClientCreate): void;
  initialImageUrl?: string | null;
};

function readCssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback;
}

function normalizeResults<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === "object") {
    const r = (payload as { results?: unknown }).results;
    if (Array.isArray(r)) return r as T[];
  }
  return [];
}

export default function ClientBasicsForm({
  value,
  onChange,
  initialImageUrl,
}: Props) {
  const { t } = useI18n("common");
  const { isOn } = useClientFieldVisibility();

  const PRIMARY = useMemo(
    () => readCssVar("--color-primary", "#4f46e5"),
    [],
  );

  const set = <K extends keyof ClientCreate>(k: K, v: ClientCreate[K]) =>
    onChange({ ...value, [k]: v });

  // Branches
  const branchesQ = useQuery<BranchDTO[]>({
    queryKey: ["branches", { page: 1 }],
    queryFn: async () => {
      const payload = await listBranches({ page: 1 });
      return normalizeResults<BranchDTO>(payload);
    },
    staleTime: 5 * 60 * 1000,
  });

  const branchOptions = useMemo(
    () =>
      [{ value: "", label: "—" }].concat(
        (branchesQ.data ?? []).map((b) => ({
          value: b.id,
          label: `${b.code} — ${b.name}`,
        })),
      ),
    [branchesQ.data],
  );

  const showProfileImage = isOn("profile_image") || isOn("profile_image_url");

  // Profile image preview
  const [preview, setPreview] = useState<string>(initialImageUrl ?? "");
  const objectUrlRef = useRef<string | null>(null);

  // Sync preview from server URL only when there is no picked local file
  useEffect(() => {
    if (!objectUrlRef.current) setPreview(initialImageUrl ?? "");
  }, [initialImageUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const onPickProfileImage = (file: File | null) => {
    set("profile_image", file);
    set("remove_profile_image", false);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (file) {
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      setPreview(url);
    } else {
      // if cleared locally, fallback to server image
      setPreview(initialImageUrl ?? "");
    }
  };

  const onRemoveProfileImage = () => {
    set("profile_image", null);
    set("remove_profile_image", true);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview("");
  };

  // Optional: when switching client_type, clear opposite-name field(s)
  const onChangeClientType = (nextType: ClientCreate["client_type"]) => {
    if (nextType === value.client_type) return;
    const next: ClientCreate = { ...value, client_type: nextType };
    if (nextType === "PERSON") {
      next.business_name = "";
    } else {
      next.first_name = "";
      next.second_name = "";
      next.last_name = "";
    }
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {/* Type / Gender / Branch */}
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("client_type") && (
          <Select
            label={t("client_type")}
            value={value.client_type}
            onChange={(e) =>
              onChangeClientType(
                e.target.value as ClientCreate["client_type"],
              )
            }
            options={[
              { value: "PERSON", label: t("client_type_person") || "Person" },
              {
                value: "BUSINESS",
                label: t("client_type_business") || "Business",
              },
            ]}
          />
        )}

        {isOn("gender") && (
          <Select
            label={t("gender")}
            value={value.gender ?? ""}
            onChange={(e) =>
              set("gender", (e.target.value || null) as Gender | null)
            }
            options={[
              { value: "", label: "—" },
              { value: "M", label: t("gender_m") || "Male" },
              { value: "F", label: t("gender_f") || "Female" },
              { value: "O", label: t("gender_o") || "Other" },
            ]}
          />
        )}

        {isOn("branch") && (
          <Select
            label={t("branch")}
            value={value.branch ?? ""}
            onChange={(e) =>
              set("branch", (e.target.value || null) as string | null)
            }
            options={branchOptions}
          />
        )}
      </div>

      {/* Photo + Names */}
      <div className="grid sm:grid-cols-3 gap-4 items-start">
        {showProfileImage && (
          <div className="flex gap-3 items-center sm:items-start">
            <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 grid place-items-center text-xs text-gray-500">
              {preview ? (
                <img
                  src={preview}
                  alt="profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{t("no_photo") || "No photo"}</span>
              )}
            </div>

            <label className="text-sm text-gray-700 dark:text-gray-200 w-full">
              {t("profile_image") || "Profile image"}
              <input
                type="file"
                accept="image/*"
                className="block mt-1 w-full border rounded px-3 py-2"
                onChange={(e) => onPickProfileImage(e.target.files?.[0] ?? null)}
              />

              {(preview || value.profile_image) && (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-2"
                  style={{ borderColor: PRIMARY }}
                  onClick={onRemoveProfileImage}
                >
                  {t("remove") || "Remove"}
                </Button>
              )}

              {value.remove_profile_image && (
                <div className="mt-1 text-xs text-amber-600">
                  {t("will_remove_on_save") || "Will remove on Save"}
                </div>
              )}
            </label>
          </div>
        )}

        {value.client_type === "PERSON" ? (
          <>
            {isOn("first_name") && (
              <Input
                label={t("first_name")}
                value={value.first_name ?? ""}
                onChange={(e) => set("first_name", e.target.value)}
              />
            )}
            {isOn("second_name") && (
              <Input
                label={t("second_name") || "Second name"}
                value={value.second_name ?? ""}
                onChange={(e) => set("second_name", e.target.value)}
              />
            )}
            {isOn("last_name") && (
              <Input
                label={t("last_name")}
                value={value.last_name ?? ""}
                onChange={(e) => set("last_name", e.target.value)}
              />
            )}
          </>
        ) : (
          <>
            {isOn("business_name") && (
              <Input
                label={t("business_name")}
                value={value.business_name ?? ""}
                onChange={(e) => set("business_name", e.target.value)}
              />
            )}
          </>
        )}
      </div>

      {/* IDs + Contact */}
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("nida_id") && (
          <Input
            label="NIDA"
            value={value.nida_id ?? ""}
            onChange={(e) => set("nida_id", e.target.value)}
          />
        )}
        {isOn("phone") && (
          <Input
            label={t("phone")}
            value={value.phone}
            onChange={(e) => set("phone", e.target.value)}
            required
          />
        )}
        {isOn("email") && (
          <Input
            label={t("email")}
            type="email"
            value={value.email ?? ""}
            onChange={(e) => set("email", e.target.value)}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("alt_phone") && (
          <Input
            label={t("alt_phone") || "Alternate phone"}
            value={value.alt_phone ?? ""}
            onChange={(e) => set("alt_phone", e.target.value)}
          />
        )}
        {isOn("whatsapp_phone") && (
          <Input
            label={t("whatsapp_phone") || "WhatsApp phone"}
            value={value.whatsapp_phone ?? ""}
            onChange={(e) => set("whatsapp_phone", e.target.value)}
          />
        )}
      </div>

      {/* Address */}
      <div className="grid sm:grid-cols-4 gap-4">
        {isOn("address_line1") && (
          <Input
            label={t("address_line1")}
            value={value.address_line1 ?? ""}
            onChange={(e) => set("address_line1", e.target.value)}
          />
        )}
        {isOn("ward") && (
          <Input
            label={t("ward")}
            value={value.ward ?? ""}
            onChange={(e) => set("ward", e.target.value)}
          />
        )}
        {isOn("district") && (
          <Input
            label={t("district")}
            value={value.district ?? ""}
            onChange={(e) => set("district", e.target.value)}
          />
        )}
        {isOn("region") && (
          <Input
            label={t("region")}
            value={value.region ?? ""}
            onChange={(e) => set("region", e.target.value)}
          />
        )}
      </div>

      {/* Country + DOB + TIN */}
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("country") && (
          <Input
            label={t("country")}
            value={value.country ?? ""}
            onChange={(e) => set("country", e.target.value)}
          />
        )}
        {isOn("date_of_birth") && (
          <Input
            label={t("date_of_birth")}
            type="date"
            value={value.date_of_birth ?? ""}
            onChange={(e) =>
              set("date_of_birth", (e.target.value || null) as string | null)
            }
          />
        )}
        {isOn("tin") && (
          <Input
            label={t("tin") || "TIN"}
            value={value.tin ?? ""}
            onChange={(e) => set("tin", e.target.value)}
          />
        )}
      </div>
    </div>
  );
}
