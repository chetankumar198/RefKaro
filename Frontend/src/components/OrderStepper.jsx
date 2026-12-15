const steps = ["PLACED", "IN_PROGRESS", "COMPLETED"];

const OrderStepper = ({ status }) => {
  const activeIndex = steps.indexOf(status);

  return (
    <div className="flex items-center gap-3 mt-3">
      {steps.map((step, index) => {
        const done = index < activeIndex;
        const active = index === activeIndex;
        const isInProgress =
          status === "IN_PROGRESS" && step === "IN_PROGRESS";

        return (
          <div key={step} className="flex items-center gap-3">
            {/* Dot */}
            <div className="relative">
              <div
                className={`
                  w-3 h-3 rounded-full transition-all duration-300
                  ${
                    done
                      ? "bg-green-500"
                      : active
                      ? step === "PLACED"
                        ? "bg-yellow-400"
                        : step === "IN_PROGRESS"
                        ? "bg-blue-500"
                        : "bg-green-500"
                      : "bg-gray-300 dark:bg-gray-600"
                  }
                `}
              />

              {/* 🔥 LIVE pulse ONLY during IN_PROGRESS */}
              {isInProgress && (
                <span className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-70" />
              )}
            </div>

            {/* Connector */}
            {index < steps.length - 1 && (
              <div
                className={`
                  w-8 h-[2px] transition-colors duration-300
                  ${
                    index < activeIndex
                      ? "bg-green-400"
                      : "bg-gray-300 dark:bg-gray-700"
                  }
                `}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default OrderStepper;
