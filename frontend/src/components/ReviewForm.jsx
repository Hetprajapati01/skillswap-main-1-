import { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ReviewForm({ swapRequest, onDone }) {
  const [rating, setRating] = useState(5),
    [comment, setComment] = useState(''),
    [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      await api.post('/reviews', { swapRequest, rating, comment });
      toast.success('Review added');
      onDone?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="review-form" onSubmit={submit}>
      <label>Your rating</label>

      <div className="stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            type="button"
            key={n}
            aria-label={`${n} stars`}
            className={n <= rating ? 'star active' : 'star'}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
      </div>

      <label htmlFor="review-comment">A few words</label>

      <textarea
        id="review-comment"
        maxLength="1000"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="What was the exchange like?"
      />

      <button className="button button-dark" disabled={busy}>
        {busy ? 'Sending…' : 'Leave a review'}
      </button>
    </form>
  );
}