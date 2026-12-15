const STATUS = {
  PLACED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  IN_PROGRESS: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
};

const StatusBadgeDark = ({ status }) => {
  return (
    <span
      className={`
        inline-flex items-center
        px-4 py-1.5
        rounded-full
        border
        text-xs font-semibold
        backdrop-blur
        ${STATUS[status] || "bg-gray-500/10 text-gray-400 border-gray-500/20"}
      `}
    >
      {status.replace("_", " ")}
    </span>
  );
};

export default StatusBadgeDark;
