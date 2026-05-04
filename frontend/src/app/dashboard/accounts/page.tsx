"use client";

import { useState, useEffect } from "react";
import { useAuth, API_BASE } from "@/lib/auth-context";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Wallet, Plus, Loader2, Shield, Copy, Check } from "lucide-react";

export default function AccountsPage() {
  const { token } = useAuth();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    kycType: "bvn" as "bvn" | "nin",
    kycID: "",
    dob: "",
  });
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    if (!token) return;

      fetch(`${API_BASE}/api/accounts`, {
        headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setAccounts(data.data?.accounts || []);
      })
      .catch(() => setError("Failed to load accounts"))
      .finally(() => setIsLoading(false));
  }, [token]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsCreating(true);

    try {
      const res = await fetch(`${API_BASE}/api/account/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token!}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to create account");

      setAccounts([...accounts, {
        _id: Date.now().toString(),
        accountNumber: data.data.accountNumber,
        accountName: data.data.accountName,
        kycType: formData.kycType,
        kycID: formData.kycID,
        isVerified: true,
      }]);
      setShowCreateForm(false);
      setFormData({ kycType: "bvn", kycID: "", dob: "" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create account");
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">Accounts</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your bank accounts
          </p>
        </div>
        {accounts.length === 0 && (
          <Button onClick={() => setShowCreateForm(!showCreateForm)}>
            <Plus className="mr-2 h-4 w-4" />
            Open Account
          </Button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Open New Account</CardTitle>
            <CardDescription>Create a new bank account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>KYC Type</Label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, kycType: "bvn" })
                      }
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium border transition-colors ${
                        formData.kycType === "bvn"
                          ? "bg-blue-600 text-white border-blue-600"
                          : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                      }`}
                    >
                      BVN
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, kycType: "nin" })
                      }
                      className={`flex-1 py-2 px-4 rounded-md text-sm font-medium border transition-colors ${
                        formData.kycType === "nin"
                          ? "bg-blue-600 text-white border-blue-600"
                          : "border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900"
                      }`}
                    >
                      NIN
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="kycID">
                    {formData.kycType === "bvn" ? "BVN" : "NIN"}
                  </Label>
                  <Input
                    id="kycID"
                    value={formData.kycID}
                    onChange={(e) =>
                      setFormData({ ...formData, kycID: e.target.value })
                    }
                    placeholder={
                      formData.kycType === "bvn" ? "11-digit BVN" : "11-digit NIN"
                    }
                    maxLength={11}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {accounts.length === 0 && !showCreateForm ? (
        <Card>
          <CardContent className="text-center py-16">
            <Wallet className="mx-auto h-16 w-16 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-50 mb-2">
              No Accounts Yet
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Open your first account to get started
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Open Account
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <Card key={account._id} className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-700" />
              <CardContent className="relative text-white p-6">
                <div className="flex items-center justify-between mb-8">
                  <Wallet className="h-6 w-6 text-white/80" />
                  <Badge
                    variant={account.isVerified ? "success" : "secondary"}
                    className="bg-white/20 text-white border-0"
                  >
                    {account.isVerified ? "Verified" : "Pending"}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-white/70">Account Number</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-mono tracking-widest">
                      {account.accountNumber}
                    </p>
                    <button
                      onClick={() =>
                        copyToClipboard(account.accountNumber, account._id)
                      }
                      className="p-1 hover:bg-white/20 rounded"
                    >
                      {copiedId === account._id ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-sm text-white/70">Account Name</p>
                  <p className="font-semibold mt-0.5">{account.accountName}</p>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-white/70">
                  <Shield className="h-4 w-4" />
                  <span>
                    KYC: {account.kycType.toUpperCase()} - {account.kycID}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
