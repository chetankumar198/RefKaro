export const calcDeliveryFee = (km) => {
  if (km <= 2) return 20;
  return 20 + (km - 2) * 8;
};

export const calcETA = (km) => {
  return Math.round(15 + km * 4);
};
