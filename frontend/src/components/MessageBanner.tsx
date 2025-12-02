interface Props {
  message: string;
  type: "success" | "error" | "info";
}

export const MessageBanner = ({ message, type }: Props) => {
  const styles = {
    success: "bg-green-900/20 border-green-700 text-green-400",
    error: "bg-red-900/20 border-red-700 text-red-400",
    info: "bg-yellow-900/20 border-yellow-700 text-yellow-400",
  };

  return (
    <div className={`mb-6 px-4 py-3 rounded-lg border ${styles[type]}`}>
      {message}
    </div>
  );
};
