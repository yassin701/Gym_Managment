"use server";

import { supabase } from "./supabase";
import { calculateExpirationDate, getBillingMonthString } from "./utils";

// --------------------------------------------------
// MEMBERS ACTIONS
// --------------------------------------------------

// 1. Fetch all members
export async function getMembers() {
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching members:", error);
    throw error;
  }
  return data;
}

// 2. Add new member
export async function insertMember(memberData) {
  const expirationDate = calculateExpirationDate(memberData.paymentDate);
  
  const { data, error } = await supabase
    .from("members")
    .insert([
      {
        name: memberData.name,
        phone: memberData.phone,
        location: memberData.location,
        price: memberData.price,
        payment_date: memberData.paymentDate,
        expiration_date: expirationDate,
        status: "Active",
      },
    ])
    .select()
    .single();

  if (error) {
    console.error("Error adding member:", error);
    throw error;
  }

  // Log initial payment receipt in payments table
  try {
    await logPaymentReceipt({
      memberId: data.id,
      memberName: data.name,
      paymentDate: data.payment_date,
      amount: data.price,
    });
  } catch (err) {
    console.error("Failed to log initial payment transaction:", err);
  }

  return data;
}

// 3. Update existing member
export async function updateMemberDetails(id, memberData) {
  const expirationDate = calculateExpirationDate(memberData.paymentDate);

  const { data, error } = await supabase
    .from("members")
    .update({
      name: memberData.name,
      phone: memberData.phone,
      location: memberData.location,
      price: memberData.price,
      payment_date: memberData.paymentDate,
      expiration_date: expirationDate,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating member details:", error);
    throw error;
  }
  return data;
}

// 4. Delete member
export async function deleteMemberRecord(id) {
  const { error } = await supabase
    .from("members")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting member:", error);
    throw error;
  }
  return true;
}

// --------------------------------------------------
// PAYMENTS LOG ACTIONS
// --------------------------------------------------

// 1. Fetch recent payments
export async function getPayments() {
  const { data, error } = await supabase
    .from("payments")
    .select("*")
    .order("payment_date", { ascending: false })
    .limit(10);

  if (error) {
    console.error("Error fetching payment logs:", error);
    throw error;
  }

  // Format keys to match frontend expectation
  return data.map((txn) => ({
    id: txn.id,
    memberName: txn.member_name,
    paymentDate: txn.payment_date,
    amount: txn.amount,
    month: txn.month,
    status: txn.status,
    memberId: txn.member_id,
  }));
}

// 2. Private helper: log payment receipt
async function logPaymentReceipt({ memberId, memberName, paymentDate, amount, billingMonth }) {
  const month = billingMonth || getBillingMonthString(paymentDate);
  
  const { data, error } = await supabase
    .from("payments")
    .insert([
      {
        member_id: memberId,
        member_name: memberName,
        payment_date: paymentDate,
        amount: amount,
        month: month,
        status: "Cleared",
      },
    ])
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

// 3. Confirm payment receipt and update member status (Sequence transaction)
export async function processMonthlyPayment(memberId, paymentDate, amount, billingMonth) {
  // First, retrieve the member's profile
  const { data: member, error: fetchErr } = await supabase
    .from("members")
    .select("name")
    .eq("id", memberId)
    .single();

  if (fetchErr || !member) {
    throw new Error(`Failed to fetch member matching ID: ${memberId}`);
  }

  const expirationDate = calculateExpirationDate(paymentDate);

  // Update member status
  const { error: updateErr } = await supabase
    .from("members")
    .update({
      status: "Active",
      payment_date: paymentDate,
      expiration_date: expirationDate,
      price: amount,
    })
    .eq("id", memberId);

  if (updateErr) {
    throw updateErr;
  }

  // Log receipt transaction
  return await logPaymentReceipt({
    memberId,
    memberName: member.name,
    paymentDate,
    amount,
    billingMonth,
  });
}

// 4. Update existing payment transaction log
export async function updatePaymentRecord(id, paymentData) {
  const month = paymentData.month || getBillingMonthString(paymentData.paymentDate);

  const { data, error } = await supabase
    .from("payments")
    .update({
      payment_date: paymentData.paymentDate,
      amount: Number(paymentData.amount),
      month: month,
      status: paymentData.status,
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating payment transaction:", error);
    throw error;
  }
  
  // Return formatted transaction
  return {
    id: data.id,
    memberName: data.member_name,
    paymentDate: data.payment_date,
    amount: data.amount,
    month: data.month,
    status: data.status,
  };
}

// 5. Delete payment transaction log
export async function deletePaymentRecord(id) {
  const { error } = await supabase
    .from("payments")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting payment transaction:", error);
    throw error;
  }
  return true;
}
