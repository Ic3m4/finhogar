import { createClient } from "@/lib/supabase/server";

export interface HouseholdMemberSummary {
  user_id: string;
  display_name: string | null;
  role: string;
}

export interface HouseholdSummary {
  id: string;
  name: string;
  currency_default: string;
  invite_code: string | null;
}

export async function getCurrentHousehold() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      user: null,
      household: null as HouseholdSummary | null,
      householdId: null,
      members: [] as HouseholdMemberSummary[],
    };
  }

  const { data: membership } = await supabase
    .from("household_members")
    .select("household_id, households(id, name, currency_default, invite_code)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  const membershipTyped = membership as unknown as
    | { household_id: string; households: HouseholdSummary | HouseholdSummary[] | null }
    | null;
  const household = membershipTyped
    ? Array.isArray(membershipTyped.households)
      ? (membershipTyped.households[0] ?? null)
      : membershipTyped.households
    : null;

  let members: HouseholdMemberSummary[] = [];
  if (membershipTyped) {
    const { data } = await supabase
      .from("household_members")
      .select("user_id, display_name, role")
      .eq("household_id", membershipTyped.household_id);
    members = (data ?? []) as HouseholdMemberSummary[];
  }

  return {
    user,
    household,
    householdId: membershipTyped?.household_id ?? null,
    members,
  };
}
