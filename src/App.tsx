/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import rawContentData from './data/contentData.json';
import type { ContentData } from './types/support';
import { Header, type ActiveTab } from './components/Header';
import { TriageView } from './components/TriageView';
import { ErrorCodeTable } from './components/ErrorCodeTable';
import { FaqSection } from './components/FaqSection';
import { PortalAndContacts } from './components/PortalAndContacts';

const contentData = rawContentData as ContentData;

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('triage');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        brandName={contentData.appMeta.brandName}
        officialWebsite={contentData.appMeta.officialWebsite}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'triage' && (
          <TriageView
            roles={contentData.roles}
            channels={contentData.channels}
            errorCases={contentData.errorCases}
            hotline={contentData.appMeta.hotline}
          />
        )}

        {activeTab === 'codes' && (
          <ErrorCodeTable codes={contentData.errorCodes} />
        )}

        {activeTab === 'faq' && <FaqSection faqs={contentData.faqs} />}

        {activeTab === 'portal' && (
          <PortalAndContacts
            officialWebsite={contentData.appMeta.officialWebsite}
            portalLinks={contentData.portalLinks}
            emailTemplates={contentData.emailTemplates}
            contacts={contentData.contacts}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-500">
          <p className="max-w-3xl leading-relaxed">
            {contentData.appMeta.disclaimer}
          </p>
          <div className="flex items-center gap-4 shrink-0 whitespace-nowrap">
            <span>Tổng đài: {contentData.appMeta.hotline}</span>
            <span aria-hidden="true">·</span>
            <a
              href={contentData.appMeta.officialWebsite}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#003B73] hover:underline"
            >
              https://www.vietinbank.vn/
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
