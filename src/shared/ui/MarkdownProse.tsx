import React from 'react';
import { assetUrl } from '../api/httpClient';
import { isSafeHttpUrl } from '../lib/formatters';

function isSafeMarkdownHref(href: string): boolean {
  if (href.startsWith('/') || href.startsWith('#') || href.startsWith('?')) {
    return true;
  }
  return isSafeHttpUrl(href);
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (isSafeMarkdownHref(href.trim())) {
        const isExternal = /^https?:\/\//i.test(href.trim());
        return (
          <a
            key={idx}
            href={href.trim()}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="font-medium text-[#1E40AF] underline underline-offset-2 hover:text-[#1E3A8A]"
          >
            {label}
          </a>
        );
      }
      return <React.Fragment key={idx}>{label}</React.Fragment>;
    }

    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#14181C]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[12px] bg-[#ECECE7] text-[#14181C] px-1.5 py-0.5 rounded"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

export function MarkdownProse({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-list`} className="space-y-1.5 pl-4 list-disc text-[#2A3036]">
        {listItems.map((item, i) => (
          <li key={i} className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`b-${index}`);
      return;
    }

    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      const [, alt, srcRaw] = imageMatch;
      const src = srcRaw.trim();
      if (isSafeHttpUrl(src) || src.startsWith('/')) {
        flushList(`img-${index}`);
        blocks.push(
          <figure
            key={`img-${index}`}
            className="my-2 max-w-[240px] rounded-lg overflow-hidden border border-[#E4E4E0] bg-[#F2F2EE]"
          >
            <img
              src={assetUrl(src)}
              alt={alt || "Arc'teryx equipment"}
              referrerPolicy="no-referrer"
              className="w-full aspect-[4/3] object-cover"
            />
          </figure>
        );
        return;
      }
    }

    if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
      flushList(`h-${index}`);
      const headingText = line.replace(/^#{1,3}\s+/, '');
      blocks.push(
        <h4
          key={`h-${index}`}
          className="font-display text-[15px] font-semibold text-[#14181C] pt-2 first:pt-0"
        >
          {renderInline(headingText)}
        </h4>
      );
      return;
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listItems.push(line.slice(2));
      return;
    }

    const numberedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (numberedMatch) {
      listItems.push(numberedMatch[1]);
      return;
    }

    flushList(`p-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="leading-relaxed text-[#2A3036]">
        {renderInline(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="space-y-2.5 text-[14px]">{blocks}</div>;
}
