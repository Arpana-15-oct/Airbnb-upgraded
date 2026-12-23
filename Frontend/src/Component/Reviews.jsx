import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import { toast } from "react-toastify";
import { authDataContext } from "../context/AuthContext";
import { listingDataContext } from "../context/Listingcontext";

// Reviews list + form. Only guests who booked the listing can submit (server enforces it).
export default function Reviews({ listingId }) {
  const { serverUrl } = useContext(authDataContext);
  const { getListing, setCardDetails, cardDetails } = useContext(listingDataContext);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await axios.get(`${serverUrl}/api/listing/reviews/${listingId}`);
      setReviews(res.data);
    } catch {
      setReviews([]);
    }
  };
  useEffect(() => { load(); }, [listingId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error("Please select a star rating");
    setSaving(true);
    try {
      const res = await axios.post(
        `${serverUrl}/api/listing/ratings/${listingId}`,
        { ratings: rating, comment },
        { withCredentials: true }
      );
      toast.success("Review saved");
      setCardDetails({ ...cardDetails, ratings: res.data.ratings, ratingCount: res.data.ratingCount });
      setComment("");
      await load();
      getListing();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save review");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold text-gray-900 mb-3">
        Reviews {reviews.length > 0 && `(${reviews.length})`}
      </h3>

      <form onSubmit={submit} className="mb-6 p-4 border border-gray-200 rounded-lg">
        <div className="flex gap-1 mb-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <FaStar
              key={n}
              onClick={() => setRating(n)}
              className={`w-6 h-6 cursor-pointer ${n <= rating ? "text-red-500" : "text-gray-300"}`}
            />
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          placeholder="Share your stay experience (only guests who booked can review)"
          className="w-full border border-gray-300 rounded-lg p-2 text-sm"
          rows={3}
        />
        <button
          disabled={saving}
          className="mt-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Submit review"}
        </button>
      </form>

      {reviews.length === 0 ? (
        <p className="text-gray-500 text-sm">No reviews yet.</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r._id} className="border-b border-gray-200 pb-3">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">{r.user?.name || "Guest"}</span>
                <span className="flex items-center gap-1 text-sm text-gray-600">
                  <FaStar className="text-red-500" /> {r.rating}
                </span>
              </div>
              {r.comment && <p className="text-gray-700 text-sm mt-1">{r.comment}</p>}
              <span className="text-xs text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
