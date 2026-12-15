import { motion } from "framer-motion";

const STATUS_UI = {
  PLACED: {
    label: "Placed",
    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300",
  },
  IN_PROGRESS: {
    label: "In Progress",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
    pulse: true,
  },
  COMPLETED: {
    label: "Completed",
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  },
};

const ProviderStatusPill = ({ status }) => {
  const ui = STATUS_UI[status] || STATUS_UI.PLACED;

  return (
    <motion.span
      key={status}
      initial={{ scale: 0.85, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.25 }}
      className={`relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold ${ui.color}`}
    >
      {/* Live pulse */}
      {ui.pulse && (
        <span className="absolute -left-1 w-2 h-2 rounded-full bg-blue-500 animate-ping" />
      )}
      {ui.label}
    </motion.span>
  );
};

export default ProviderStatusPill;
