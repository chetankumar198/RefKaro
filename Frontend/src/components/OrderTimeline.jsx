// const TIMELINE = [
//   { key: "PLACED", label: "Order Placed" },
//   { key: "PROVIDER_ASSIGNED", label: "Provider Assigned" },
//   { key: "IN_PROGRESS", label: "Work Started" },
//   { key: "COMPLETED", label: "Completed" },
// ];

// const INDEX = {
//   PLACED: 0,
//   PROVIDER_ASSIGNED: 1,
//   IN_PROGRESS: 2,
//   COMPLETED: 3,
// };

// const OrderTimeline = ({ status }) => {
//   const active = INDEX[status] ?? 0;

//   return (
//     <div className="flex items-center justify-between">
//       {TIMELINE.map((step, i) => {
//         const done = i <= active;

//         return (
//           <div key={step.key} className="flex-1 flex flex-col items-center">
//             <div
//               className={`w-4 h-4 rounded-full ${
//                 done ? "bg-green-500" : "bg-gray-300"
//               }`}
//             />
//             {i !== TIMELINE.length - 1 && (
//               <div
//                 className={`h-0.5 w-full ${
//                   done ? "bg-green-300" : "bg-gray-200"
//                 }`}
//               />
//             )}
//             <span
//               className={`mt-2 text-xs ${
//                 done ? "text-gray-800 font-medium" : "text-gray-400"
//               }`}
//             >
//               {step.label}
//             </span>
//           </div>
//         );
//       })}
//     </div>
//   );
// };

// export default OrderTimeline;
