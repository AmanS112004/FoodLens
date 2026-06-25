import React, { useState } from 'react';
import { useApp } from '../store/context';
import { Users, Sparkles, MessageSquare, ThumbsUp, Star, Award, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function CommunityFeedback() {
  const { products, user, submitReview } = useApp();
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [commentText, setCommentText] = useState('');
  const [feedComments, setFeedComments] = useState([
    { id: 'c-1', productName: 'Optimum Nutrition Gold Standard Whey', username: 'arnold_lifts', rating: 5, text: 'Awesome purity, digestability is great. Zero bloat.', votes: 24, verdict: 'Excellent', date: '2026-06-18' },
    { id: 'c-2', productName: 'MuscleBlaze High Protein Muesli', username: 'clean_eater', rating: 2, text: 'This is basically candy. 27g carbs and only 10g protein. Avoid if you are cutting.', votes: 42, verdict: 'Average - High Sugar', date: '2026-06-20' },
    { id: 'c-3', productName: 'Amul High Protein Lassi', username: 'budget_fit', rating: 5, text: 'Best protein source per rupee in India. Highly recommend for pure casein/whey ratio.', votes: 19, verdict: 'Good', date: '2026-06-21' }
  ]);

  const handleVote = (id) => {
    setFeedComments(prev => 
      prev.map(c => c.id === id ? { ...c, votes: c.votes + 1 } : c)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText) return alert('Please enter review comment.');

    const targetProduct = products.find(p => p.id === selectedProductId);
    const mockNewComment = {
      id: `c-${Date.now()}`,
      productName: targetProduct?.name || 'Protein Product',
      username: user?.name || 'anonymous_lifter',
      rating,
      text: commentText,
      votes: 1,
      verdict: targetProduct?.verdict || 'Good',
      date: new Date().toISOString().split('T')[0]
    };

    setFeedComments(prev => [mockNewComment, ...prev]);
    setCommentText('');
    
    // Call server async
    await submitReview(selectedProductId, rating, commentText);
  };

  const getVerdictStyle = (verdict) => {
    if (verdict === 'Excellent') return 'bg-brand-primary/10 text-brand-primary border-brand-primary/20';
    if (verdict === 'Good') return 'bg-emerald-50 text-emerald-700 border-emerald-250';
    if (verdict.startsWith('Average')) return 'bg-yellow-50 text-yellow-750 border-yellow-200';
    return 'bg-red-50 text-red-750 border-red-200';
  };

  return (
    <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-brand-primary bg-brand-primary/10 border border-brand-primary/10 rounded-full mb-3">
          <Users className="w-3.5 h-3.5" />
          COMMUNITY FEEDBACK PORTAL
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal mb-3">
          Verified User Reviews
        </h2>
        <p className="text-sm text-brand-charcoal/70 font-medium font-sans">
          Crowdsourced nutrition analysis submissions. Upvote helpful audits and post your own label checks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Submit form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="premium-card p-6 bg-brand-cardBg">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70 mb-4 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-brand-primary" />
              Write product audit review
            </h4>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-1">Select Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full p-2.5 text-xs bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none font-bold"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-1">Purity Rating</label>
                <div className="flex items-center gap-1.5 py-1">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setRating(val)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star className={`w-6 h-6 ${val <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-brand-charcoal/20'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-1">Observation review</label>
                <textarea
                  required
                  rows="3"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share details on digestion quality, label transparency, or warning additives discovered..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FFFEEF] border border-brand-primary/10 rounded-lg focus:border-brand-primary focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full btn-primary py-3 text-xs uppercase tracking-wider font-extrabold"
              >
                Post Audit Observation
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Community list feed */}
        <div className="lg:col-span-7 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-brand-charcoal/60 mb-2 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-brand-primary" />
            Live submissions feed
          </h4>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {feedComments.map((comment) => (
              <div key={comment.id} className="premium-card p-5 bg-[#FFFEEF] flex flex-col justify-between border-brand-primary/15 hover:border-brand-primary/25">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-brand-primary/5 mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-brand-secondary border border-brand-primary/20 text-brand-charcoal text-[10px] font-bold flex items-center justify-center">
                        {comment.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-[10px] font-bold text-brand-charcoal/70">@{comment.username}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.5 border rounded uppercase ${getVerdictStyle(comment.verdict)}`}>
                        {comment.verdict}
                      </span>
                      <span className="text-[9px] font-bold text-brand-charcoal/40">{comment.date}</span>
                    </div>
                  </div>

                  <h5 className="text-xs font-bold text-brand-charcoal mb-1">{comment.productName}</h5>
                  
                  <div className="flex items-center gap-0.5 mb-2.5">
                    {[1, 2, 3, 4, 5].map((val) => (
                      <Star key={val} className={`w-3.5 h-3.5 ${val <= comment.rating ? 'fill-yellow-400 text-yellow-400' : 'text-brand-charcoal/20'}`} />
                    ))}
                  </div>

                  <p className="text-xs font-semibold text-brand-charcoal/80 leading-relaxed">
                    {comment.text}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-brand-primary/5 flex justify-end">
                  <button
                    onClick={() => handleVote(comment.id)}
                    className="flex items-center gap-1.5 text-[10px] font-extrabold text-brand-charcoal/65 hover:text-brand-primary"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    Helpful ({comment.votes})
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
