// clients/forms/ClientBasicsForm.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Button } from "../../../components/ui/Button";
import { listBranches } from "../../branches/api";
import type { BranchDTO } from "../../branches/types";
import type { ClientCreatePayload, Gender } from "../types";
import { useI18n } from "@/i18n/useI18n";
import { useClientFieldVisibility } from "../utils/useClientFieldVisibility";

type Props = {
  value: ClientCreatePayload;
  onChange(next: ClientCreatePayload): void;
  initialImageUrl?: string | null;
};

function readCssVar(name: string, fallback: string) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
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

export default function ClientBasicsForm({ value, onChange, initialImageUrl }: Props) {
  const { t } = useI18n("common");
  const { isOn, isRequired } = useClientFieldVisibility();

  const PRIMARY = useMemo(() => readCssVar("--color-primary", "#4f46e5"), []);

  const set = <K extends keyof ClientCreatePayload>(k: K, v: ClientCreatePayload[K]) =>
    onChange({ ...value, [k]: v });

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

  const allowProfileUpload = isOn("profile_image");
  const showProfileImage = allowProfileUpload || (Boolean(initialImageUrl) && isOn("profile_image_url"));

  const [preview, setPreview] = useState<string>(initialImageUrl ?? "");
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    // keep server preview only when user has not picked local file
    if (!objectUrlRef.current) setPreview(initialImageUrl ?? "");
  }, [initialImageUrl]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const onPickProfileImage = (file: File | null) => {
    set("profile_image", file);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (file) {
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      setPreview(url);
    } else {
      setPreview(initialImageUrl ?? "");
    }
  };

  const onClearSelectedImage = () => {
    // NOTE: backend haina remove-profile-image; hii ni "clear selection" tu.
    set("profile_image", null);

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setPreview(initialImageUrl ?? "");
  };

  const onChangeClientType = (nextType: ClientCreatePayload["client_type"]) => {
    if (nextType === value.client_type) return;
    const next: ClientCreatePayload = { ...value, client_type: nextType };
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
      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("client_type") && (
          <Select
            label={t("client_type")}
            value={value.client_type}
            onChange={(e) => onChangeClientType(e.target.value as ClientCreatePayload["client_type"])}
            options={[
              { value: "PERSON", label: t("client_type_person") || "Person" },
              { value: "BUSINESS", label: t("client_type_business") || "Business" },
            ]}
            required={isRequired("client_type")}
          />
        )}

        {isOn("gender") && (
          <Select
            label={t("gender")}
            value={value.gender ?? ""}
            onChange={(e) => set("gender", (e.target.value || null) as Gender | null)}
            options={[
              { value: "", label: "—" },
              { value: "M", label: t("gender_m") || "Male" },
              { value: "F", label: t("gender_f") || "Female" },
              { value: "O", label: t("gender_o") || "Other" },
            ]}
            required={isRequired("gender")}
          />
        )}

        {isOn("branch") && (
          <Select
            label={t("branch")}
            value={value.branch ?? ""}
            onChange={(e) => set("branch", (e.target.value || null) as string | null)}
            options={branchOptions}
            required={isRequired("branch")}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 items-start">
        {showProfileImage && (
          <div className="flex gap-3 items-center sm:items-start">
            <div className="h-16 w-16 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 grid place-items-center text-xs text-gray-500">
              {preview ? (
                <img src={preview} alt="profile" className="h-full w-full object-cover" />
              ) : (
                <span>{t("no_photo") || "No photo"}</span>
              )}
            </div>

            <label className="text-sm text-gray-700 dark:text-gray-200 w-full">
              {t("profile_image") || "Profile image"}
              {allowProfileUpload && (
                <input
                  type="file"
                  accept="image/*"
                  className="block mt-1 w-full border rounded px-3 py-2"
                  onChange={(e) => onPickProfileImage(e.currentTarget.files?.[0] ?? null)}
                />
              )}

              {value.profile_image && allowProfileUpload && (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-2"
                  style={{ borderColor: PRIMARY }}
                  onClick={onClearSelectedImage}
                >
                  {t("clear_selection") || "Clear selection"}
                </Button>
              )}

              {initialImageUrl && !value.profile_image && (
                <div className="mt-1 text-xs text-gray-500">
                  {t("photo_on_server_note") ||
                    "Note: Removing an existing server photo requires backend support; you can replace it by uploading a new photo."}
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
                required={isRequired("first_name")}
              />
            )}
            {isOn("second_name") && (
              <Input
                label={t("second_name") || "Second name"}
                value={value.second_name ?? ""}
                onChange={(e) => set("second_name", e.target.value)}
                required={isRequired("second_name")}
              />
            )}
            {isOn("last_name") && (
              <Input
                label={t("last_name")}
                value={value.last_name ?? ""}
                onChange={(e) => set("last_name", e.target.value)}
                required={isRequired("last_name")}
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
                required={isRequired("business_name")}
              />
            )}
          </>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("nida_id") && (
          <Input
            label="NIDA"
            value={value.nida_id ?? ""}
            onChange={(e) => set("nida_id", e.target.value)}
            required={isRequired("nida_id")}
          />
        )}
        {isOn("phone") && (
          <Input
            label={t("phone")}
            value={value.phone ?? ""}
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
            required={isRequired("email")}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("alt_phone") && (
          <Input
            label={t("alt_phone") || "Alternate phone"}
            value={value.alt_phone ?? ""}
            onChange={(e) => set("alt_phone", e.target.value)}
            required={isRequired("alt_phone")}
          />
        )}
        {isOn("whatsapp_phone") && (
          <Input
            label={t("whatsapp_phone") || "WhatsApp phone"}
            value={value.whatsapp_phone ?? ""}
            onChange={(e) => set("whatsapp_phone", e.target.value)}
            required={isRequired("whatsapp_phone")}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        {isOn("address_line1") && (
          <Input
            label={t("address_line1")}
            value={value.address_line1 ?? ""}
            onChange={(e) => set("address_line1", e.target.value)}
            required={isRequired("address_line1")}
          />
        )}
        {isOn("ward") && (
          <Input
            label={t("ward")}
            value={value.ward ?? ""}
            onChange={(e) => set("ward", e.target.value)}
            required={isRequired("ward")}
          />
        )}
        {isOn("district") && (
          <Input
            label={t("district")}
            value={value.district ?? ""}
            onChange={(e) => set("district", e.target.value)}
            required={isRequired("district")}
          />
        )}
        {isOn("region") && (
          <Input
            label={t("region")}
            value={value.region ?? ""}
            onChange={(e) => set("region", e.target.value)}
            required={isRequired("region")}
          />
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {isOn("country") && (
          <Input
            label={t("country")}
            value={value.country ?? ""}
            onChange={(e) => set("country", e.target.value)}
            required={isRequired("country")}
          />
        )}
        {isOn("date_of_birth") && (
          <Input
            label={t("date_of_birth")}
            type="date"
            value={value.date_of_birth ?? ""}
            onChange={(e) => set("date_of_birth", e.target.value)}
            required={isRequired("date_of_birth")}
          />
        )}
        {isOn("tin") && (
          <Input
            label={t("tin") || "TIN"}
            value={value.tin ?? ""}
            onChange={(e) => set("tin", e.target.value)}
            required={isRequired("tin")}
          />
        )}
      </div>
    </div>
  );
}
