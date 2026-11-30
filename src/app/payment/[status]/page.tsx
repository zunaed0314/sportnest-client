import Link from "next/link";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ status: string }>;
  searchParams: Promise<{ tranId?: string; reason?: string }>;
};

const VALID_STATUSES = new Set(["success", "fail", "cancel"]);

export default async function PaymentResultPage({
  params,
  searchParams,
}: PageProps) {
  const { status } = await params;

  if (!VALID_STATUSES.has(status)) {
    notFound();
  }

  const { tranId, reason } = await searchParams;

  const isSuccess = status === "success";
  const isCancel = status === "cancel";
  const isSlotCollision = reason === "slot_expired_contact_support";

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="card w-full border border-base-300 bg-base-100 p-8 shadow-sm">
        <span
          className={`badge mx-auto mb-3 ${
            isSuccess
              ? "badge-success"
              : isCancel || isSlotCollision
                ? "badge-warning"
                : "badge-error"
          }`}
        >
          {isSuccess
            ? "Verified"
            : isCancel
              ? "Cancelled"
              : isSlotCollision
                ? "Action Required"
                : "Verification Failed"}
        </span>

        <h1 className="text-2xl font-bold">
          {isSuccess
            ? "Advance Payment Confirmed"
            : isCancel
              ? "Payment Cancelled"
              : isSlotCollision
                ? "Slot Hold Expired During Checkout"
                : "Payment Failed"}
        </h1>

        <p className="mt-3 text-sm text-base-content/75">
          {isSuccess
            ? "Your 30% advance deposit is verified and your slot is locked. Pay the remaining balance at the venue."
            : isCancel
              ? "You cancelled checkout. The temporary slot hold has been released."
              : isSlotCollision
                ? "Your 15-minute slot hold expired before payment completed and another player booked this slot. Your payment details were logged—please contact support with your Transaction ID for a refund."
                : "We could not verify this payment. Your slot hold has been released so you can try again."}
        </p>

        {tranId && (
          <p className="mt-4 rounded-lg bg-base-200 px-3 py-2 font-mono text-xs">
            Transaction ID: {tranId}
          </p>
        )}

        {!isSuccess && !isSlotCollision && reason && (
          <p className="mt-2 text-xs text-base-content/60">Reason: {reason}</p>
        )}

        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard" className="btn btn-primary btn-sm">
            Go to Dashboard
          </Link>
          <Link
            href={isSlotCollision ? "/contact" : "/facilities"}
            className="btn btn-ghost btn-sm"
          >
            {isSlotCollision ? "Contact Support" : "Browse Venues"}
          </Link>
        </div>
      </div>
    </main>
  );
}
