// features/branches/pages/ViewBranch.tsx
import React from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getBranch } from "../api";
import type { Branch } from "../types";
import HasPermission from "../../../components/guard/HasPermission";

const ViewBranch: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  const q = useQuery<Branch, Error>({
    queryKey: ["branch", id],
    queryFn: () => getBranch(id!),
    enabled: !!id,
    staleTime: 10_000,
  });

  if (q.isLoading) return <div>Loading…</div>;
  if (q.isError) return <div className="text-red-600 text-sm">{q.error.message}</div>;
  if (!q.data) return <div className="text-sm">Not found.</div>;

  const b = q.data;

  return (
    <div className="space-y-4">
      {/* Edit link at the top */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">
          Branch: {b.name} <span className="text-gray-500">({b.code})</span>
        </h1>
        <HasPermission perm="Tenants | branch | Can change branch">
          <Link to={`/branches/${b.id}/edit`} className="underline text-sm">
            Edit
          </Link>
        </HasPermission>
      </div>

      <div className="card card-p">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-gray-500">Code</div>
            <div>{b.code}</div>
          </div>
          <div>
            <div className="text-gray-500">Name</div>
            <div>{b.name}</div>
          </div>
          <div>
            <div className="text-gray-500">Tenant</div>
            <div>{b.tenant ?? "-"}</div>
          </div>
          <div>
            <div className="text-gray-500">ID</div>
            <div>{b.id}</div>
          </div>
          <div>
            <div className="text-gray-500">Created</div>
            <div>{b.created_at ? new Date(b.created_at).toLocaleString() : "-"}</div>
          </div>
          <div>
            <div className="text-gray-500">Updated</div>
            <div>{b.updated_at ? new Date(b.updated_at).toLocaleString() : "-"}</div>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Link to="/branches" className="underline text-sm">
          Back to list
        </Link>
        <HasPermission perm="Tenants | branch | Can change branch">
          <Link to={`/branches/${b.id}/edit`} className="underline text-sm">
            Edit
          </Link>
        </HasPermission>
      </div>
    </div>
  );
};

export default ViewBranch;
