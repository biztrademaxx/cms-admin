"use client";

import VisitorPassSection from "@/components/marketing/leads/visitorPassSection";

import React, { useState } from "react";
import { useQuery } from "@apollo/client";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import SalesLayoutShell from "./salesLayoutShell";
import { SalesLoadErrorNotice, useBrowserOnlineStatus } from "./salesLoadError";
import { useSalesSession } from "./useSalesSession";
import Button from "@/components/ui/button/Button";
import Badge from "@/components/ui/badge/Badge";
import StatusUpdateModal from "@/components/marketing/leads/statusUpdateModal";
import ContactPersonSection from "@/components/marketing/leads/contactPersonSection";
import LeadInfoTable from "@/components/marketing/leads/leadInfoTable";
import LeadTimeline from "@/components/marketing/leads/leadTimeline";
import {
  GetFilteredLeadsDocument,
  GetLeadByIdDocument,
  LeadSource,
  LeadStatus,
  LeadType,
} from "@/gql_generated/graphql";
import {
  getStatusLabel,
  getStatusColor,
} from "@/components/marketing/leads/leadStatusConfig";
import { getPhaseForStatus } from "@/components/marketing/leads/leadPipeline";
import { Phone, Mail, ArrowLeft, Edit, ChevronLeft, ChevronRight } from "lucide-react";

const SalesLeadDetail = () => {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasListContext = Boolean(searchParams.toString());
  const leadId = params.leadId as string;
  const rawPage = Number(searchParams.get("page"));
  const listPage = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const rawLetter = (searchParams.get("letter") ?? "").trim().toUpperCase();
  const listLetter = rawLetter === "#" || /^[A-Z]$/.test(rawLetter) ? rawLetter : "";
  const phoneSearch = (searchParams.get("phone") ?? "").trim();
  const statusFilter = searchParams.get("status") ?? "";
  const leadTypeFilter = searchParams.get("type") ?? "";
  const sourceParam = searchParams.get("source");
  const sourceFilter = Object.values(LeadSource).find((source) => source === sourceParam);
  const { session, loadingSession, projectMemberships, openProjectPicker, handleLogout } =
    useSalesSession();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const isOnline = useBrowserOnlineStatus();

  const { data, loading, error: leadError, refetch: refetchLead } = useQuery(GetLeadByIdDocument, {
    variables: { id: leadId },
    skip: !leadId,
    fetchPolicy: 'cache-and-network',
    pollInterval: 30000,
  });

  const pageLeadsQuery = useQuery(GetFilteredLeadsDocument, {
    variables: {
      input: {
        projectId: session?.projectId ?? "",
        assignedToId: session?.salesPersonId ?? "",
        page: listPage,
        limit: hasListContext ? 50 : 500,
        ...(phoneSearch && { phone: phoneSearch }),
        ...(sourceFilter && { source: sourceFilter }),
        ...(statusFilter && { status: statusFilter as LeadStatus }),
        ...(leadTypeFilter && { leadType: leadTypeFilter as LeadType }),
        ...(listLetter && { letter: listLetter }),
      },
    },
    skip: !session?.projectId || !session?.salesPersonId,
    fetchPolicy: "cache-and-network",
  });

  const pageLeads = pageLeadsQuery.data?.getFilteredLeads?.leads ?? [];
  const leadIndex = pageLeads.findIndex((item) => item.id === leadId);
  const previousLead = leadIndex > 0 ? pageLeads[leadIndex - 1] : null;
  const nextLead =
    leadIndex >= 0 && leadIndex < pageLeads.length - 1
      ? pageLeads[leadIndex + 1]
      : null;
  const listQueryString = searchParams.toString();
  const openListLead = (id: string) => {
    router.push(
      "/sales/leads/" +
        encodeURIComponent(id) +
        (listQueryString ? "?" + listQueryString : "")
    );
  };
  const returnToList = () => {
    router.push("/sales" + (listQueryString ? "?" + listQueryString : ""));
  };
  const retrySalesQueries = () =>
    Promise.allSettled([refetchLead(), pageLeadsQuery.refetch()]);

  const lead = data?.getLeadById;

  if (!session || loadingSession || (loading && !lead)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  if (!lead && leadError) {
    return (
      <SalesLayoutShell
        userName={session.name}
        projectName={session.projectName}
        projectId={session.projectId}
        leadSource={sourceFilter}
        projectMemberships={projectMemberships}
        onOpenProjectPicker={openProjectPicker}
        onLogout={handleLogout}
      >
        <SalesLoadErrorNotice
          error={leadError}
          isOnline={isOnline}
          onRetry={() => refetchLead()}
          retrying={loading}
        />
      </SalesLayoutShell>
    );
  }

  const canAccess =
    lead &&
    lead.projectId === session.projectId &&
    lead.assignedToId === session.salesPersonId;

  if (!lead || !canAccess) {
    return (
      <SalesLayoutShell
        userName={session.name}
        projectName={session.projectName}
        projectId={session.projectId}
        leadSource={sourceFilter}
        projectMemberships={projectMemberships}
        onOpenProjectPicker={openProjectPicker}
        onLogout={handleLogout}
      >
        <p className="text-center text-gray-500 py-12">
          Lead not found or not assigned to you in this project
        </p>
      </SalesLayoutShell>
    );
  }

  const phase = getPhaseForStatus(lead.status);

  return (
    <SalesLayoutShell
      userName={session.name}
      projectName={session.projectName}
      projectId={session.projectId}
      leadSource={sourceFilter}
      projectMemberships={projectMemberships}
      onOpenProjectPicker={openProjectPicker}
      onLogout={handleLogout}
    >
      <div className="space-y-6">
        {(leadError || pageLeadsQuery.error || !isOnline) && (
          <SalesLoadErrorNotice
            error={leadError ?? pageLeadsQuery.error}
            isOnline={isOnline}
            onRetry={retrySalesQueries}
            retrying={loading || pageLeadsQuery.loading}
          />
        )}
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div className="flex items-start gap-3">
            <button
              onClick={returnToList}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 mt-1"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                {lead.name}
              </h2>
              <p className="text-sm text-gray-500">{lead.companyName || lead.email}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge size="sm" color={getStatusColor(lead.status)}>
                  {getStatusLabel(lead.status)}
                </Badge>
                <span className={`text-xs px-2 py-0.5 rounded-full text-white ${phase.color}`}>
                  {phase.label} Phase
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {lead.phone && (
              <a href={`tel:${lead.phone}`}>
                <Button size="sm" variant="outline" startIcon={<Phone className="w-4 h-4" />}>
                  Call
                </Button>
              </a>
            )}
            {lead.email && (
              <a href={`mailto:${lead.email}`}>
                <Button size="sm" variant="outline" startIcon={<Mail className="w-4 h-4" />}>
                  Email
                </Button>
              </a>
            )}
            <Button size="sm" onClick={() => setStatusModalOpen(true)} startIcon={<Edit className="w-4 h-4" />}>
              Update Status
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5">
            <LeadInfoTable mode="sales" lead={lead} />
            <VisitorPassSection key={lead.visitorPass?.id} pass={lead.visitorPass} />

            <ContactPersonSection
              leadId={lead.id}
              contactPersonName={lead.contactPersonName}
              contactPersonPhone={lead.contactPersonPhone}
              contactPersonDesignation={lead.contactPersonDesignation}
              contactPersonEmail={lead.contactPersonEmail}
            />

            {leadIndex >= 0 && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!previousLead}
                  onClick={() => previousLead && openListLead(previousLead.id)}
                  startIcon={<ChevronLeft className="h-4 w-4" />}
                >
                  Previous
                </Button>
                <span className="text-xs text-gray-500">
                  {leadIndex + 1} of {pageLeads.length} on this page
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!nextLead}
                  onClick={() => nextLead && openListLead(nextLead.id)}
                  endIcon={<ChevronRight className="h-4 w-4" />}
                >
                  Next
                </Button>
              </div>
            )}
          </div>

          <div className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5">
            <LeadTimeline leadId={lead.id} currentStatus={lead.status} />
          </div>
        </div>
      </div>

      <StatusUpdateModal
        isOpen={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        leadId={lead.id}
        leadName={lead.name}
        currentStatus={lead.status}
        currentLeadType={lead.leadType}
        projectId={session.projectId}
        changedById={session.salesPersonId}
        changedByName={session.name}
      />
    </SalesLayoutShell>
  );
};

export default SalesLeadDetail;
