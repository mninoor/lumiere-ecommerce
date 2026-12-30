
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function ProductReviews({ productId }) {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchReviews = async () => {
    try {
      const response = await api.get(`/reviews/${productId}`);
      setReviews(response.data.reviews || []);
    } catch (err) {
      setError("Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (!comment.trim()) {
      setError("Please write your review.");
      return;
    }

    setSubmitting(true);

    try {
      await api.post(`/reviews/${productId}`, {
        rating,
        comment: comment.trim(),
      });

      setMessage("Your review has been submitted successfully!");
      setComment("");
      setRating(5);
      setLoading(true);
      await fetchReviews();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-16 border-t border-[#e5ddd2] pt-12">
      <h2 className="mb-8 font-serif text-3xl text-[#29251f]">
        Customer Reviews
      </h2>

      <div className="mb-10 border border-[#e5ddd2] bg-white p-6 sm:p-8">
        <h3 className="mb-5 font-serif text-2xl">Write a Review</h3>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm">Your Rating</label>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className={`text-3xl ${
                    star <= rating ? "text-[#b08d57]" : "text-gray-300"
                  }`}
                  aria-label={`Rate ${star} stars`}
                >
                  ★
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm">Your Comment</label>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              rows={4}
              required
              className="w-full border border-[#ded5c9] p-3 text-sm outline-none focus:border-[#987b5d]"
            />
          </div>

          {message && (
            <p className="text-sm text-green-700">{message}</p>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="bg-[#29251f] px-8 py-3 text-xs tracking-[2px] text-white hover:bg-[#8b7967] disabled:opacity-50"
          >
            {submitting ? "SUBMITTING..." : "SUBMIT REVIEW"}
          </button>
        </form>
      </div>

      <div>
        <h3 className="mb-6 font-serif text-2xl">
          What Customers Say
        </h3>

        {loading ? (
          <p className="text-sm text-gray-500">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="border border-[#e5ddd2] bg-white p-6 text-sm text-gray-500">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div
                key={review.review_id}
                className="border border-[#e5ddd2] bg-white p-6"
              >
                <h4 className="font-medium">
                  {review.full_name || "Customer"}
                </h4>

                <p className="my-2 text-lg tracking-widest text-[#b08d57]">
                  {"★".repeat(Number(review.rating))}
                  <span className="text-gray-300">
                    {"★".repeat(5 - Number(review.rating))}
                  </span>
                </p>

                <p className="text-sm leading-6 text-gray-600">
                  {review.comment}
                </p>

                <p className="mt-3 text-xs text-gray-400">
                  {new Date(review.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductReviews;
