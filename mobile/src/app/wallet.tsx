import { useState } from "react";
import { Text, View } from "react-native";
import { Badge, Button, Card, Chip, GradientCard, H1, H2, Input, Loading, Note, Row, Screen, Small } from "@/components/ui";
import { showAlert } from "@/lib/alert";
import { api } from "@/lib/api";
import { colors, gradients, rupees, timeAgo } from "@/lib/theme";
import type { WalletSummary } from "@/lib/types";
import { handleError, useApi } from "@/lib/useApi";

export default function VirtualWalletScreen() {
  const { data, loading, reload, setData } = useApi<WalletSummary>("/wallet");
  const [amount, setAmount] = useState("");
  const [payoutDetails, setPayoutDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const upiValue = payoutDetails || data?.payoutUpi || "";
  const available = data?.availableBalance ?? 0;

  async function requestWithdrawal() {
    const amt = Number(amount) || 0;
    if (amt <= 0 || amt > available) {
      showAlert("Invalid amount", `Please enter an amount between ₹1 and ${rupees(available)}.`);
      return;
    }
    if (!upiValue.trim()) {
      showAlert("Payout details needed", "Please enter your UPI ID or Bank account details.");
      return;
    }
    setSubmitting(true);
    try {
      const updated = await api<WalletSummary>("/wallet/withdraw", {
        method: "POST",
        body: { amount: amt, payoutDetails: upiValue.trim() },
      });
      setData(updated);
      setAmount("");
      showAlert("Withdrawal Requested 🎉", `₹${amt.toLocaleString("en-IN")} requested. Admin will process your payout within 24 hours.`);
    } catch (e) {
      handleError(e);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen edges={["bottom"]} onRefresh={reload} refreshing={loading && !data}>
      {loading && !data ? <Loading /> : null}

      <GradientCard colors={gradients.brand}>
        <Small style={{ color: "#fff", opacity: 0.9, fontWeight: "700" }}>AVAILABLE VIRTUAL WALLET BALANCE</Small>
        <H1 style={{ color: "#fff", fontSize: 34 }}>{rupees(available)}</H1>
        <Row gap={18} style={{ marginTop: 4 }}>
          <View>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 15 }}>{rupees(data?.pendingWithdrawal ?? 0)}</Text>
            <Text style={{ color: "#fff", fontSize: 11, opacity: 0.9 }}>Pending (24h)</Text>
          </View>
          <View>
            <Text style={{ color: "#fff", fontWeight: "800", fontSize: 15 }}>{rupees(data?.totalPaidOut ?? 0)}</Text>
            <Text style={{ color: "#fff", fontSize: 11, opacity: 0.9 }}>Total Paid Out</Text>
          </View>
        </Row>
      </GradientCard>

      <Note tone="green">
        ⏱️ Withdrawals are reviewed and paid by SheZone Admin within 24 hours. Your UPI / bank details are visible only to you and Admin.
      </Note>

      <Card>
        <H2>Request Withdrawal from Admin</H2>
        <Row style={{ justifyContent: "space-between" }}>
          <Small>Available to withdraw: {rupees(available)}</Small>
          {available > 0 ? <Chip label={`Withdraw all (${rupees(available)})`} onPress={() => setAmount(String(available))} /> : null}
        </Row>
        <Input
          label="Withdrawal Amount (₹)"
          value={amount}
          onChangeText={(t) => setAmount(t.replace(/\D/g, ""))}
          keyboardType="number-pad"
          placeholder="e.g. 1500"
        />
        <Input
          label="Payout UPI ID / Bank Account (Admin only)"
          value={upiValue}
          onChangeText={setPayoutDetails}
          placeholder="priya@okhdfcbank"
          autoCapitalize="none"
        />
        <Button
          title="Request Withdrawal (24h Payout)"
          onPress={requestWithdrawal}
          loading={submitting}
          disabled={!Number(amount) || Number(amount) > available || !upiValue.trim()}
        />
      </Card>

      <Card>
        <H2>Wallet Transactions & Payouts</H2>
        {!data?.transactions.length ? (
          <Small>No wallet transactions yet.</Small>
        ) : (
          data.transactions.map((tx) => (
            <Row key={tx.id} style={{ paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line, justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1, gap: 2, paddingRight: 8 }}>
                <Text style={{ fontWeight: "700", fontSize: 14, color: colors.ink }}>{tx.title}</Text>
                <Small>
                  {timeAgo(tx.createdAt)}
                  {tx.payoutDetails ? ` · ${tx.payoutDetails}` : ""}
                </Small>
              </View>
              <View style={{ alignItems: "flex-end", gap: 4 }}>
                <Text style={{ fontWeight: "800", fontSize: 15, color: tx.kind === "CREDIT" ? colors.green : colors.pink }}>
                  {tx.kind === "CREDIT" ? "+" : "-"}
                  {rupees(tx.amount)}
                </Text>
                <Badge
                  label={tx.status === "PENDING" ? "Pending · 24h" : tx.status}
                  tone={tx.status === "PAID" || tx.status === "COMPLETED" ? "green" : tx.status === "PENDING" ? "amber" : "red"}
                />
              </View>
            </Row>
          ))
        )}
      </Card>
    </Screen>
  );
}
