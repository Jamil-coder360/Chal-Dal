import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/AuthContext";
import { productApi } from "../../services/productApi";

const StarRating = ({ rating = 0 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <svg
        key={star}
        className={`w-4 h-4 ${
          star <= rating ? "text-yellow-400" : "text-gray-200"
        }`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ))}
  </div>
);

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString();
};

const ReviewCard = ({ review }) => {
  const name = review.user?.name || "Customer";
  const avatar = review.user?.profile;

  return (
    <div className="py-5 border-b border-gray-200 last:border-0">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-3">
          {avatar ? (
            <img
              src={avatar}
              alt={name}
              className="w-11 h-11 rounded-full object-cover"
            />
          ) : (
            <div className="w-11 h-11 rounded-full bg-green-100 text-green-700 flex items-center justify-center font-semibold">
              {name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-sm font-semibold text-gray-800">{name}</p>
            <StarRating rating={Number(review.rating || 0)} />
          </div>
        </div>
        <span className="text-sm text-gray-400 whitespace-nowrap">
          {formatDate(review.createdAt)}
        </span>
      </div>
      {review.comment && (
        <p className="text-sm text-gray-500 mt-2">{review.comment}</p>
      )}
      {review.reply && (
        <div className="mt-3 rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
          <span className="font-semibold text-gray-700">Admin reply: </span>
          {review.reply}
        </div>
      )}
    </div>
  );
};

export default function CustomerFeedbackTab({
  productId,
  reviews = [],
  loading = false,
  error = "",
  onReviewCreated,
}) {
  const { user } = useContext(AuthContext);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [orderId, setOrderId] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const userId = user?.id ?? user?._id ?? user?.userId;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    if (!userId) {
      setSubmitError("Please sign in before submitting a review.");
      return;
    }

    if (!rating) {
      setSubmitError("Please select a star rating.");
      return;
    }

    if (!orderId.trim()) {
      setSubmitError("Please enter your order ID.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await productApi.createReview({
        userId,
        productId,
        orderId: orderId.trim(),
        rating,
        comment: comment.trim(),
      });
      const review = response.data ?? response;
      onReviewCreated?.(review);
      setRating(0);
      setOrderId("");
      setComment("");
      toast.success("Review submitted for approval.");
    } catch (requestError) {
      setSubmitError(requestError.message || "Unable to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl py-6">
      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-xl border border-gray-200 p-5"
      >
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Write a product review
        </h3>

        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Rating</p>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(star)}
                aria-label={`${star} star`}
                className="p-0.5"
              >
                <svg
                  className={`w-7 h-7 ${
                    star <= (hoverRating || rating)
                      ? "text-yellow-400"
                      : "text-gray-200"
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>
            ))}
          </div>
        </div>

        <label className="block mb-4">
          <span className="block text-sm font-medium text-gray-700 mb-1">
            Order ID
          </span>
          <input
            value={orderId}
            onChange={(event) => setOrderId(event.target.value)}
            pattern="[a-fA-F0-9]{24}"
            title="Enter a valid 24-character MongoDB order ID"
            required
            placeholder="Enter your order ID"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-500"
          />
        </label>

        <label className="block mb-4">
          <span className="block text-sm font-medium text-gray-700 mb-1">
            Comment
          </span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            rows={4}
            placeholder="Share your experience"
            className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-green-500"
          />
        </label>

        {submitError && (
          <p className="mb-3 text-sm text-red-500">{submitError}</p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-green-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm text-gray-500">Loading customer feedback...</p>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : reviews.length === 0 ? (
        <p className="text-sm text-gray-500">No approved reviews yet.</p>
      ) : (
        reviews.map((review) => (
          <ReviewCard key={review.id ?? review._id} review={review} />
        ))
      )}
    </div>
  );
}
