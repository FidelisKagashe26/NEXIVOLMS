import React from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getTenant } from "../api";

const ViewTenant: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useQuery({
    queryKey: ["tenant", id],
    queryFn: () => getTenant(id!),
    enabled: !!id,
  });

  if (isLoading || !id) return <div>Loading…</div>;
  if (error) {
    const msg =
      error instanceof Error ? error.message : "Failed to load tenant";
    return <div className="text-sm text-red-600">{msg}</div>;
  }
  if (!data) return <div>Not found</div>;

  return (
    <div className="card card-p">
      <h1 className="text-xl font-semibold mb-2">
        {data.name} <span className="text-gray-500">({data.code})</span>
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-gray-500">Primary Color</div>
          <div>{data.primary_color ?? "-"}</div>
        </div>
        <div>
          <div className="text-gray-500">Secondary Color</div>
          <div>{data.secondary_color ?? "-"}</div>
        </div>
        <div>
          <div className="text-gray-500">Sender ID</div>
          <div>{data.sender_id ?? "-"}</div>
        </div>
      </div>
    </div>
  );
};

export default ViewTenant;
