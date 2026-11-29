import { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import type { FaqItem } from '../types/support';
import { matchesQuery } from '../utils/textSearch';

interface FaqSectionProps {
  faqs: FaqItem[];
}

export function FaqSection({ faqs }: FaqSectionProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [openIds, setOpenIds] = useState<string[]>([faqs[0]?.id ?? '']);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(faqs.map((item) => item.category)));
    return ['Tất cả', ...unique];
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((item) => {
      if (selectedCategory !== 'Tất cả' && item.category !== selectedCategory) {
        return false;
      }
      return matchesQuery(query, [
        item.category,
        item.question,
        item.answer,
        ...(item.keyPoints ?? []),
        item.owner,
      ]);
    });
  }, [faqs, selectedCategory, query]);

  const toggleOpen = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Hỏi đáp nghiệp vụ (Q&amp;A) &amp; Quy định triển khai
            </h1>
            <p className="text-sm text-slate-600">
              Tổng hợp hướng dẫn nghiệp vụ từ Thư viện Tri thức (KM): Cyber Risk, Bảo hiểm hóa đơn,
              Alias, Gói Smart/1015, SMS BSDS, VTB Teller, Ngoại tệ và digiGOLD.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500 tabular-nums shrink-0">
            {filteredFaqs.length} chuyên đề
          </span>
        </div>

        <div className="space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm câu hỏi nghiệp vụ: Cyber Risk, Alias, SMS BSDS, Gói 1015, digiGOLD, Hộ chiếu..."
              aria-label="Tìm kiếm câu hỏi nghiệp vụ"
              className="w-full h-11 pl-10 pr-10 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0072CE]/25 focus:border-[#0072CE]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Xóa từ khóa Q&A"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                    isActive
                      ? 'bg-[#003B73] text-white border-[#003B73]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200 overflow-hidden">
        {filteredFaqs.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-900">
              Không tìm thấy nội dung Q&amp;A phù hợp
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedCategory('Tất cả');
              }}
              className="text-xs font-semibold text-[#0072CE] hover:underline cursor-pointer"
            >
              Hiển thị tất cả chuyên đề
            </button>
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isOpen = openIds.includes(faq.id);
            return (
              <div key={faq.id} className="bg-white">
                <button
                  type="button"
                  onClick={() => toggleOpen(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-5 sm:px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/80 transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <div className="text-xs text-slate-500">
                      <span>{faq.category}</span>
                      {faq.owner && (
                        <>
                          <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
                          <span>Đầu mối: {faq.owner}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
                      {faq.question}
                    </h2>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 mt-1 transition-transform ${
                      isOpen ? 'rotate-180 text-[#003B73]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-5 pt-1 space-y-3 text-sm text-slate-700 leading-relaxed">
                    <p>{faq.answer}</p>
                    {faq.keyPoints && faq.keyPoints.length > 0 && (
                      <ul className="space-y-2 pl-4 list-disc text-slate-600">
                        {faq.keyPoints.map((point, i) => (
                          <li key={i}>{point}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
