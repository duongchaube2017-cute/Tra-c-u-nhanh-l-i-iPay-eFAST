import { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  PhoneCall,
} from 'lucide-react';
import type { ContactNode, EmailTemplate, PortalLink } from '../types/support';
import { copyToClipboard } from '../utils/textSearch';

interface PortalAndContactsProps {
  officialWebsite: string;
  portalLinks: PortalLink[];
  emailTemplates: EmailTemplate[];
  contacts: ContactNode[];
}

export function PortalAndContacts({
  officialWebsite,
  portalLinks,
  emailTemplates,
  contacts,
}: PortalAndContactsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyTemplate = async (tpl: EmailTemplate) => {
    const fullText = `Gửi tới: ${tpl.recipient}\nTiêu đề: ${tpl.subject}\n\n${tpl.body}`;
    const ok = await copyToClipboard(fullText);
    if (ok) {
      setCopiedId(tpl.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === tpl.id ? null : prev));
      }, 2000);
    }
  };

  return (
    <div className="space-y-8">
      {/* Official VietinBank Portal Feature Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-[#C8102E]">
            Cổng chính thức Ngân hàng TMCP Công Thương Việt Nam
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
            Truy cập nhanh Website VietinBank &amp; Tài nguyên hỗ trợ
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Mở trực tiếp cổng thông tin chính thức{' '}
            <span className="font-mono text-slate-800">{officialWebsite}</span> để truy cập
            iPay Web, eFAST doanh nghiệp, bộ cài VietinBank Signer, biểu phí và hướng dẫn khách hàng.
          </p>
        </div>

        <a
          href={officialWebsite}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-[#003B73] hover:bg-[#002B54] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="w-4 h-4" aria-hidden="true" />
          <span>Truy cập https://www.vietinbank.vn/</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </section>

      {/* Portal Links Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Liên kết nghiệp vụ &amp; Tài liệu gốc
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {portalLinks.map((link) => {
            const isDoc = link.category === 'document';
            return (
              <div
                key={link.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    {isDoc ? (
                      <FileText className="w-4 h-4 text-[#C8102E]" aria-hidden="true" />
                    ) : (
                      <Globe className="w-4 h-4 text-[#0072CE]" aria-hidden="true" />
                    )}
                    <span>
                      {link.category === 'official'
                        ? 'Trang chủ chính thức'
                        : link.category === 'document'
                          ? 'Tài liệu PDF đính kèm'
                          : 'Công cụ tra cứu & Hướng dẫn'}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 leading-snug">
                    {link.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {link.description}
                  </p>
                </div>

                <div>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0072CE] hover:text-[#003B73] hover:underline"
                  >
                    <span>{link.ctaLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Internal BSS / CNTT Email Templates */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-slate-900">
            Mẫu Email &amp; Ticket BSS gửi hỗ trợ nội bộ
          </h2>
          <p className="text-sm text-slate-600">
            Sao chép nhanh mẫu chuẩn theo công văn nghiệp vụ để gửi TT CNTT, AML hoặc tạo BSS.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {emailTemplates.map((tpl) => {
            const isCopied = copiedId === tpl.id;
            return (
              <div
                key={tpl.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs font-mono text-[#0072CE]">{tpl.recipient}</p>
                      <h3 className="text-base font-semibold text-slate-900 leading-snug">
                        {tpl.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyTemplate(tpl)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Đã sao chép</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Sao chép mẫu</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-500">
                    Khi nào dùng: {tpl.whenToUse}
                  </p>

                  <pre className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {`Tiêu đề: ${tpl.subject}\n\n${tpl.body}`}
                  </pre>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Directory Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center gap-2">
          <PhoneCall className="w-4 h-4 text-[#003B73]" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900">
            Danh bạ đầu mối tiếp nhận &amp; Phối hợp xử lý
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Đơn vị / Đầu mối</th>
                <th className="py-3 px-5">Phạm vi hỗ trợ</th>
                <th className="py-3 px-5">Kênh liên hệ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {contacts.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 align-top">
                  <td className="py-3.5 px-5 font-semibold text-slate-900 min-w-[220px]">
                    <div>{c.name}</div>
                    <div className="text-xs font-normal text-slate-500 mt-0.5">
                      {c.channelType}
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-slate-600 leading-relaxed min-w-[260px]">
                    {c.scope}
                  </td>
                  <td className="py-3.5 px-5 font-mono text-xs text-[#003B73] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                      {c.contact}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
