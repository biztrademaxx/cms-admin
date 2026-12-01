"use client";

import React, { useEffect } from "react";
import { gql, useLazyQuery } from "@apollo/client";
import { Download } from "lucide-react";
import Button from "@/components/ui/button/Button";
import { LeadStatus, LeadType } from "@/gql_generated/graphql";
import { getLeadTypeLabel, getStatusLabel } from "./leadStatusConfig";

const GET_LEAD_EXPORT_DATA = gql`
  query ExportLeadsToExcel($projectId: String!) {
    getLeadsByProjectId(projectId: $projectId) {
      name
      companyName
      email
      leadType
      status
      jobTitle
      city
      state
      country
      industry
    }
  }
`;

type LeadExportQuery = {
  getLeadsByProjectId: Array<{
    name: string;
    companyName?: string | null;
    email: string;
    leadType: LeadType;
    status: LeadStatus;
    jobTitle?: string | null;
    city?: string | null;
    state?: string | null;
    country?: string | null;
    industry?: string | null;
  }>;
};

type LeadExportVariables = { projectId: string };

type ExportLeadsButtonProps = {
  projectId: string;
  fileName: string;
};

const ExportLeadsButton: React.FC<ExportLeadsButtonProps> = ({ projectId, fileName }) => {
  const [exportLeads, { loading, data }] = useLazyQuery<LeadExportQuery, LeadExportVariables>(
    GET_LEAD_EXPORT_DATA,
    { fetchPolicy: "network-only" }
  );

  useEffect(() => {
    const leads = data?.getLeadsByProjectId;
    if (!leads) return;
    if (leads.length === 0) {
      window.alert("No data to export");
      return;
    }

    void (async () => {
      const XLSX = await import("xlsx");
      const rows = leads.map((lead) => ({
        Name: lead.name,
        Company: lead.companyName ?? "",
        Email: lead.email,
        "Lead Type": getLeadTypeLabel(lead.leadType),
        Status: getStatusLabel(lead.status),
        Designation: lead.jobTitle ?? "",
        City: lead.city ?? "",
        State: lead.state ?? "",
        Country: lead.country ?? "",
        Industry: lead.industry ?? "",
      }));
      const worksheet = XLSX.utils.json_to_sheet(rows, {
        header: [
          "Name",
          "Company",
          "Email",
          "Lead Type",
          "Status",
          "Designation",
          "City",
          "State",
          "Country",
          "Industry",
        ],
      });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
      const safeFileName = fileName.replace(/[<>:"\\|?*]/g, "_").replace(/\//g, "_");
      XLSX.writeFile(workbook, `${safeFileName}.xlsx`);
    })();
  }, [data, fileName]);

  return (
    <Button
      size="sm"
      variant="outline"
      disabled={loading}
      onClick={() => void exportLeads({ variables: { projectId } })}
      startIcon={<Download className="w-4 h-4" />}
    >
      {loading ? "Exporting..." : "Export Excel"}
    </Button>
  );
};

export default ExportLeadsButton;
