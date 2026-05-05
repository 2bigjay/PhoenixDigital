"use client";

import { useState, useEffect } from "react";
import { useAuth, API_BASE } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  TrendingUp,
  Plus,
  Shield,
} from "lucide-react";
import Link from "next/link";

interface Customer {
  _id: string;
  accountNumber: string;
  accountName: string;
  isVerified: boolean;
}

interface Transaction {
  _id: string;
  transactionId: string;
  fromAccount: string;
  toAccount: string;
  amount: number;
  narration?: string;
  status: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [accounts, setAccounts] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    async function fetchData() {
      try {
        const [accountsRes, transactionsRes] = await Promise.all([
          fetch(`${API_BASE}/api/accounts`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_BASE}/api/transfer?userId=${user?.userId}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (accountsRes.ok) {
          const data = await accountsRes.json();
          setAccounts(data.data?.accounts || []);
        }

        if (transactionsRes.ok) {
          const data = await transactionsRes.json();
          setTransactions(data.data || []);
        }
      } catch {
        setError("Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [token, user?.userId]);

  const totalBalance = 0;

  const recentTransactions = transactions.slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="relative overflow-hidden">
          <CardHeader className="pb-2">
            <CardDescription>Total Balance</CardDescription>
            <CardTitle className="text-2xl">
              ₦{totalBalance.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
              <TrendingUp className="h-4 w-4" />
              <span>+2.5% from last month</span>
            </div>
          </CardContent>
          <div className="absolute -right-4 -bottom-4 h-24 w-24 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-500/10" />
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Accounts</CardDescription>
            <CardTitle className="text-2xl">{accounts.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/accounts">
              <Button variant="ghost" size="sm" className="p-0 h-auto text-sm text-blue-600 hover:text-blue-500">
                View all <ArrowUpRight className="ml-1 h-3 w-3" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Transactions</CardDescription>
            <CardTitle className="text-2xl">{transactions.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/transfers">
              <Button variant="ghost" size="sm" className="p-0 h-auto text-sm text-blue-600 hover:text-blue-500">
                View all <ArrowUpRight className="ml-1 h-3 w-3" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>KYC Status</CardDescription>
            <CardTitle className="text-2xl">
              {accounts.some((a) => a.isVerified) ? (
                <span className="text-green-600 dark:text-green-400">Verified</span>
              ) : (
                <span className="text-yellow-600 dark:text-yellow-400">Pending</span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/kyc">
              <Button variant="ghost" size="sm" className="p-0 h-auto text-sm text-blue-600 hover:text-blue-500">
                <Shield className="mr-1 h-3 w-3" /> Manage KYC
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Account Card */}
        <Card className="lg:col-span-1 bg-gradient-to-br from-blue-600 to-purple-700 text-white border-0">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Wallet className="h-6 w-6 text-white/80" />
              <span className="text-sm text-white/70">HexBank</span>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm text-white/70">Available Balance</p>
              <p className="text-3xl font-bold mt-1">
                ₦{totalBalance.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
              </p>
            </div>
            {accounts.length > 0 ? (
              <div>
                <p className="text-sm text-white/70">Account Number</p>
                <p className="text-lg font-mono tracking-widest mt-1">
                  {accounts[0].accountNumber}
                </p>
                <p className="text-sm text-white/70 mt-1">{accounts[0].accountName}</p>
              </div>
            ) : (
              <Link href="/dashboard/accounts">
                <Button className="w-full bg-white/20 hover:bg-white/30 text-white border-0">
                  <Plus className="mr-2 h-4 w-4" />
                  Open Account
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Your latest activity</CardDescription>
              </div>
              <Link href="/dashboard/transfers">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <ArrowUpRight className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-sm">No transactions yet</p>
                <Link href="/dashboard/transfers">
                  <Button variant="link" className="mt-2 text-blue-600">
                    Make your first transfer
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentTransactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={
                          tx.fromAccount === accounts[0]?.accountNumber
                            ? "h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center"
                            : "h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center"
                        }
                      >
                        {tx.fromAccount === accounts[0]?.accountNumber ? (
                          <ArrowUpRight className="h-4 w-4 text-red-600 dark:text-red-400" />
                        ) : (
                          <ArrowDownLeft className="h-4 w-4 text-green-600 dark:text-green-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {tx.fromAccount === accounts[0]?.accountNumber
                            ? `Sent to ${tx.toAccount}`
                            : `Received from ${tx.fromAccount}`}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(tx.createdAt).toLocaleDateString("en-NG", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={
                          tx.fromAccount === accounts[0]?.accountNumber
                            ? "text-sm font-semibold text-red-600 dark:text-red-400"
                            : "text-sm font-semibold text-green-600 dark:text-green-400"
                        }
                      >
                        {tx.fromAccount === accounts[0]?.accountNumber ? "-" : "+"}₦
                        {tx.amount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
                      </p>
                      <Badge
                        variant={tx.status === "success" ? "success" : "secondary"}
                        className="mt-1"
                      >
                        {tx.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
