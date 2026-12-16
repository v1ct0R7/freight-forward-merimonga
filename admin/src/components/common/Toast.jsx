const Toast = ({ toast }) => {
  if (!toast) return null;

  const style =
    toast.type === "error"
      ? "border border-red-600 bg-white text-red-600"
      : "bg-black text-white";

  return (
    <div
      role="status"
      className={`fixed bottom-6 right-6 z-[60] max-w-sm rounded px-4 py-3 text-sm shadow-lg ${style}`}
    >
      {toast.message}
    </div>
  );
};

export default Toast;
