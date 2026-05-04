"use client";

import { useState, useEffect } from "react";
import { useAuth, API_BASE } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Send, ArrowUpRight, ArrowDownLeft, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

interface Customer {
  _id: string;
  accountNumber: string;
  accountName: string;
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

export default function TransfersPage() {
  const { token } = useAuth();
  const [accounts, setAccounts] = useState<Customer[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [recipientName, setRecipientName] = useState("");

  const [formData, setFormData] = useState({
    fromAccount: "",
    toAccount: "",
    amount: "",
    narration: "",
  });

  useEffect(() => {
    if (!token) return;

    Promise.all([
      fetch(`${API_BASE}/api/accounts`, { headers: { Authorization: `Bearer ${token!}` } }).then((r) => r.json()),
      fetch(`${API_BASE}/api/transfer`, { headers: { Authorization: `Bearer ${token!}` } }).then((r) => r.json()),
    ])
      .then(([accountsData, transactionsData]) => {
        if (accountsData.success) setAccounts(accountsData.data?.accounts || []);
        if (transactionsData.success) setTransactions(transactionsData.data?.transactions || []);
      })
      .catch(() => setError("Failed to load data"))
      .finally(() => setIsLoading(false));
  }, [token]);

  useEffect(() => {
    if (accounts.length > 0 && !formData.fromAccount) {
      setFormData((prev) => ({ ...prev, fromAccount: accounts[0].accountNumber }));
    }
  }, [accounts, formData.fromAccount]);

  const lookupName = async () => {
    if (!formData.toAccount || formData.toAccount.length !== 10) return;

    setIsLookingUp(true);
    setRecipientName("");

    try {
      const res = await fetch(`${API_BASE}/api/account/name-enquiry/${formData.toAccount}`, {
        headers: { Authorization: `Bearer ${token!}` },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRecipientName(data.data.accountName);
      }
    } catch {
      // Name lookup failed silently
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSending(true);

    try {
      const res = await fetch(`${API_BASE}/api/transfer`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token!}`,
        },
        body: JSON.stringify({
          fromAccount: formData.fromAccount,
          toAccount: formData.toAccount,
          amount: parseFloat(formData.amount),
          narration: formData.narration || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Transfer failed");

      setTransactions([{
        _id: Date.now().toString(),
        transactionId: data.data.transactionId,
        fromAccount: formData.fromAccount,
        toAccount: formData.toAccount,
        amount: parseFloat(formData.amount),
        narration: formData.narration || undefined,
        status: "success",
        createdAt: new Date().toISOString(),
      }, ...transactions]);
      setSuccess("Transfer completed successfully!");
      setFormData({ fromAccount: accounts[0]?.accountNumber || "", toAccount: "", amount: "", narration: "" });
      setRecipientName("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Transfers</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Send money and view transaction history
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-sm text-green-600 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {success}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Transfer Form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Send Money</CardTitle>
            <CardDescription>Transfer funds to another account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleTransfer} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fromAccount">From Account</Label>
                <select
                  id="fromAccount"
                  value={formData.fromAccount}
                  onChange={(e) =>
                    setFormData({ ...formData, fromAccount: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-gray-200 dark:border-gray-800 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-950 dark:focus-visible:ring-gray-300 dark:text-gray-50"
                  required
                >
                  {accounts.map((acc) => (
                    <option key={acc._id} value={acc.accountNumber}>
                      {acc.accountNumber} - {acc.accountName}
                    </option>
                  ))}
                </select>
                {accounts.length === 0 && (
                  <p className="text-xs text-red-500">No accounts available. Open one first.</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="toAccount">Recipient Account</Label>
                <div className="flex gap-2">
                  <Input
                    id="toAccount"
                    value={formData.toAccount}
                    onChange={(e) => {
                      setFormData({ ...formData, toAccount: e.target.value });
                      setRecipientName("");
                    }}
                    onBlur={lookupName}
                    placeholder="10-digit account number"
                    maxLength={10}
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={lookupName}
                    disabled={isLookingUp || formData.toAccount.length !== 10}
                  >
                    {isLookingUp ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Lookup"
                    )}
                  </Button>
                </div>
                {recipientName && (
                  <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                    {recipientName}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                    ₦
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    placeholder="0.00"
                    className="pl-7"
                    min="1"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="narration">Narration (Optional)</Label>
                <Input
                  id="narration"
                  value={formData.narration}
                  onChange={(e) =>
                    setFormData({ ...formData, narration: e.target.value })
                  }
                  placeholder="What is this transfer for?"
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isSending || accounts.length === 0}
              >
                {isSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send Money
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Transaction History */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>Recent transfers and activity</CardDescription>
          </CardHeader>
          <CardContent>
            {transactions.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <Send className="mx-auto h-12 w-12 mb-4 opacity-50" />
                <p className="text-sm">No transactions yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={
                          tx.fromAccount === accounts.find((a) => a.accountNumber === tx.fromAccount)?.accountNumber
                            ? "h-10 w-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center"
                            : "h-10 w-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center"
                        }
                      >
                        {tx.fromAccount === accounts.find((a) => a.accountNumber === tx.fromAccount)?.accountNumber ? (
                          <ArrowUpRight className="h-4 w-4 text-red-600 dark:text-red-400" />
                        ) : (
                          <ArrowDownLeft className="h-4 w-4 text-green-600 dark:text-green-400" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {tx.narration || `Transfer to ${tx.toAccount}`}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(tx.createdAt).toLocaleDateString("en-NG", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          <span className="mx-1">·</span>
                          <span className="font-mono text-xs">{tx.transactionId}</span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p
                        className={`text-sm font-semibold ${
                          tx.fromAccount === accounts.find((a) => a.accountNumber === tx.fromAccount)?.accountNumber
                            ? "text-red-600 dark:text-red-400"
                            : "text-green-600 dark:text-green-400"
                        }`}
                      >
                        {tx.fromAccount === accounts.find((a) => a.accountNumber === tx.fromAccount)?.accountNumber
                          ? "-"
                          : "+"}
                        ₦{tx.amount.toLocaleString("en-NG", { minimumFractionDigits: 2 })}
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
