import Swal from "sweetalert2";

export async function confirmAction({
  title,
  text,
  confirmText = "Yes",
  danger = false,
}: {
  title: string;
  text?: string;
  confirmText?: string;
  danger?: boolean;
}): Promise<boolean> {
  const result = await Swal.fire({
    title,
    text,
    icon: danger ? "warning" : "question",
    showCancelButton: true,
    confirmButtonText: confirmText,
    confirmButtonColor: danger ? "#dc2626" : "#16a34a",
    cancelButtonColor: "#6b7280",
    reverseButtons: true,
  });
  return result.isConfirmed;
}

export const toast = (icon: "success" | "error" | "info", title: string) =>
  Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
  });

export const showError = (message: string) =>
  Swal.fire({ icon: "error", title: "Error", text: message });