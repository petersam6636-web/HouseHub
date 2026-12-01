"use client";

import { useState, type ReactNode } from "react";
import type { ProjectWithRelations } from "@/types";
import { appContext } from "./appContext";
import AuthorizationPasswordGate from "@/components/AuthorizationPasswordGate";

export default function ContextFile({
  children,
}: {
  children: ReactNode;
}) {
  const [projects, setProjects] = useState<ProjectWithRelations[]>([]);
  const [authenticatedId, setAuthenticatedId] = useState<string | null>(null);
  const [authorizationPasswordReady, setAuthorizationPasswordReady] =
    useState(false);

  return (
    <appContext.Provider
      value={{
        projects,
        setProjects,
        authenticatedId,
        setAuthenticatedId,
        authorizationPasswordReady,
      }}
    >
      <AuthorizationPasswordGate
        onReadinessChange={setAuthorizationPasswordReady}
      />
      {children}
    </appContext.Provider>
  );
}