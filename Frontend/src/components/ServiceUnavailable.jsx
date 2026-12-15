const ServiceUnavailable = () => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
      <h2 className="text-xl font-semibold mb-2">
        😔 Service not available
      </h2>
      <p className="text-gray-500 max-w-md">
        We don’t have providers delivering to this location yet.
        Try changing your delivery address.
      </p>
    </div>
  );
};

export default ServiceUnavailable;
