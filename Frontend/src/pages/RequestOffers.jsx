import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getOffersForIntent,
  acceptOffer,
} from "../services/offer.service";

const RequestOffers = () => {
  const { intentId } = useParams();
  const navigate = useNavigate();

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(null);

  const loadOffers = async () => {
    try {
      setLoading(true);
      const data = await getOffersForIntent(intentId);
      setOffers(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
    const timer = setInterval(loadOffers, 5000); // live updates
    return () => clearInterval(timer);
  }, [intentId]);

  const handleAccept = async (offerId) => {
    try {
      setAccepting(offerId);
      await acceptOffer(offerId);
      toast.success("Offer accepted");

      navigate("/orders");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setAccepting(null);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: "40px auto", padding: 16 }}>
      <h2>Offers for your request</h2>

      {loading && <p>Loading offers…</p>}

      {!loading && offers.length === 0 && (
        <p>No offers yet. Providers are being notified…</p>
      )}

      {offers.map((offer) => (
        <div
          key={offer._id}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 12,
            padding: 16,
            marginBottom: 12,
          }}
        >
          <h4>{offer.providerId.name}</h4>
          <p>Category: {offer.providerId.category}</p>
          <p>Price: ₹{offer.price}</p>

          <button
            onClick={() => handleAccept(offer._id)}
            disabled={accepting === offer._id}
            style={{
              marginTop: 8,
              padding: "10px 14px",
              borderRadius: 8,
              border: "none",
              background: "#22c55e",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {accepting === offer._id ? "Accepting…" : "Accept Offer"}
          </button>
        </div>
      ))}
    </div>
  );
};

export default RequestOffers;
