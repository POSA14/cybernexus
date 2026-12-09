"use server";

import { argon2Verify } from "hash-wasm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSecurityEvent, eventSchema, updateAlert } from "@/lib/events";
import { getOperatorSession } from "@/lib/session";

export type LoginState = {
  error?: string;
};

export async function login(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const password = formData.get("password");
  const hash = process.env.SENTINELX_OPERATOR_PASSWORD_HASH;
  const organisationId = process.env.SENTINELX_ORGANISATION_ID;

  if (typeof password !== "string" || !hash?.startsWith("$argon2id$") || !organisationId) {
    return { error: "Sign-in is not configured. Check the server setup." };
  }

  if (!(await argon2Verify({ password, hash }))) {
    return { error: "That password was not recognised." };
  }

  const session = await getOperatorSession();
  session.operator = { id: "operator", organisationId };
  await session.save();
  redirect("/");
}

export async function logout(): Promise<void> {
  const session = await getOperatorSession();
  await session.destroy();
  redirect("/");
}

export async function createManualEvent(formData: FormData): Promise<void> {
  const session = await getOperatorSession();
  const operator = session.operator;
  if (!operator) redirect("/");

  const parsedEvent = eventSchema.safeParse({
    title: formData.get("title"),
    source: formData.get("source"),
    asset: formData.get("asset"),
    severity: formData.get("severity"),
    description: formData.get("description"),
    occurredAt: formData.get("occurredAt"),
  });
  if (!parsedEvent.success) redirect("/?notice=invalid-event");

  await createSecurityEvent(operator.organisationId, operator.id, parsedEvent.data);
  revalidatePath("/");
  redirect("/?notice=event-created");
}

export async function changeAlertStatus(formData: FormData): Promise<void> {
  const session = await getOperatorSession();
  const operator = session.operator;
  if (!operator) redirect("/");

  const alertId = formData.get("alertId");
  const status = formData.get("status");
  if (typeof alertId !== "string" || !/^[0-9a-f-]{36}$/i.test(alertId)) {
    redirect("/?notice=invalid-alert");
  }
  if (status !== "acknowledged" && status !== "resolved") {
    redirect("/?notice=invalid-alert");
  }

  await updateAlert(operator.organisationId, operator.id, alertId, status);
  revalidatePath("/");
}
