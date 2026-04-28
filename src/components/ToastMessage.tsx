"use client";

type ToastMessageProps = {
  message: string;
  type?: "success" | "error" | "info";
};

export default function ToastMessage({
  message,
  type = "info",
}: ToastMessageProps) {
  if (!message) return null;

  const styles =
    type === "success"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
      : type === "error"
      ? "border-red-500/30 bg-red-500/10 text-red-200"
      : "border-blue-500/30 bg-blue-500/10 text-blue-200";

  return (
    <div
      className={`fixed right-6 top-6 z-50 rounded-2xl border px-5 py-4 text-sm shadow-2xl backdrop-blur-xl ${styles}`}
    >
      {message}
    </div>
  );
}