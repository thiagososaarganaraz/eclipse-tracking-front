"use client"

import { useCallback, useEffect, useState } from "react"
import { getTeams, getBudgets, getInvoices, getAvailability, getBillingMetrics } from "@/lib/api"
import type { Team, Budget, Invoice, Availability, BillingMetrics } from "@/types"

/**
 * Shared hook for managing team and budget data across modules
 */
export function useTeamBillingContext() {
  const [teams, setTeams] = useState<Team[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTeamBillingData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [teamsData, budgetsData] = await Promise.all([getTeams(), getBudgets()])
      setTeams(teamsData)
      setBudgets(budgetsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load team billing data")
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    teams,
    budgets,
    isLoading,
    error,
    fetchTeamBillingData,
  }
}

/**
 * Shared hook for managing invoice and team availability data
 */
export function useInvoiceAvailabilityContext() {
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [availability, setAvailability] = useState<Availability[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInvoiceAvailabilityData = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const [invoicesData, availabilityData] = await Promise.all([getInvoices(), getAvailability()])
      setInvoices(invoicesData)
      setAvailability(availabilityData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoice and availability data")
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    invoices,
    availability,
    isLoading,
    error,
    fetchInvoiceAvailabilityData,
  }
}

/**
 * Shared hook for team member billing information
 * Integrates team members with their associated budgets and invoices
 */
export function useTeamMemberBilling(teamId?: string) {
  const [teamMemberBilling, setTeamMemberBilling] = useState<
    Array<{
      teamMemberId: string
      name: string
      email: string
      assignedBudgets: Budget[]
      relatedInvoices: Invoice[]
    }>
  >([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchTeamMemberBilling = useCallback(async (tId: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const [teamsData, budgetsData, invoicesData] = await Promise.all([getTeams(), getBudgets(tId), getInvoices()])

      const team = teamsData.find((t) => t.id === tId)
      if (team) {
        const memberBilling = team.members?.map((member) => ({
          teamMemberId: member.id,
          name: member.name,
          email: member.email,
          assignedBudgets: budgetsData.filter((b) => b.teamId === tId || member.id === member.id),
          relatedInvoices: invoicesData.filter((i) => i.teamId === tId || member.id === member.id),
        })) || []
        setTeamMemberBilling(memberBilling)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load team member billing data")
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (teamId) {
      fetchTeamMemberBilling(teamId)
    }
  }, [teamId, fetchTeamMemberBilling])

  return {
    teamMemberBilling,
    isLoading,
    error,
  }
}

/**
 * Shared hook for comprehensive team metrics
 * Combines team, budget, and invoice data for dashboards
 */
export function useTeamMetrics(teamId: string, userId: string) {
  const [metrics, setMetrics] = useState<BillingMetrics | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const metricsData = await getBillingMetrics(teamId || userId)
      setMetrics(metricsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load metrics")
    } finally {
      setIsLoading(false)
    }
  }, [teamId, userId])

  useEffect(() => {
    if (teamId || userId) {
      fetchMetrics()
    }
  }, [teamId, userId, fetchMetrics])

  return {
    metrics,
    isLoading,
    error,
  }
}
