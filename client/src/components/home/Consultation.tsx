/**
 * 15 Nov 2026 (the reviewer's change brief, approved by the client through Anupam): this band no longer sits under the
 * hero, where it made the home page look like it was promoting the practitioner before the café or the store. It now
 * closes the page, right above the address and the contact buttons, so the journey ends: what we cook, what we sell,
 * how it is grown, then talk to Dr. Swati or visit. The client's disclaimer line and the "not medical treatment"
 * clause are gone from here. 15 Nov 2026, later (Anupam, with Dr. Swati's approval): the medicine sentence went too, here and on Our story.
 *
 * Free consultation with Dr. (Mrs.) Swati Chhajed (client, 23 Oct 2026): "anyone willing to have a chat session with
 * her can connect directly", visible at a glance. Second section of the home page, and the target of the lime
 * "Free consultation" button in the navigation on every page (#consult).
 *
 * 3 Nov 2026 (reviewer: the site is cluttered): one slim band instead of a two-column block with a card. Left: the offer,
 * her own story and the client's disclaimer with the safety note (kept together, always; spec 28 Oct). Right: who you
 * will talk to, her qualifications on one line, and the button. The preview of the first WhatsApp message is gone (the
 * message is still filled in when WhatsApp opens). The chat goes straight to her own number (lib/whatsapp.ts).
 * Her photo is its own site photo slot ("consult-portrait"), never her founder portrait: each photo appears once.
 * Until one is uploaded the card shows the Re seal, not an empty frame.
 */

import { MessageCircle } from "lucide-react";
import { ReMark } from "@/components/BrandMark";
import { useSiteMedia } from "@/components/SiteImage";
import { consultation } from "@/data/brand";
import { consultChatUrl } from "@/lib/whatsapp";
import { useCopy } from "@/contexts/CatalogContext";

function Avatar() {
  const { photo, alt } = useSiteMedia("consult-portrait");
  if (!photo) {
    return (
      <span className="consult__avatar consult__avatar--seal" aria-hidden="true">
        <ReMark />
      </span>
    );
  }
  return (
    <span className="consult__avatar">
      <img src={photo.urlSmall ?? photo.url} width={96} height={96} alt={alt || consultation.name} loading="lazy" decoding="async" />
    </span>
  );
}

export function Consultation() {
  const title = useCopy("consultation-title", consultation.title);
  const topic = useCopy("consultation-topic", consultation.topic);
  const story = useCopy("consultation-story", consultation.story);
  const href = consultChatUrl(consultation.message);

  return (
    <section id="consult" className="consult" aria-labelledby="consult-title">
      <div className="wrap consult__inner">
        <div className="consult__text" data-reveal>
          <h2 id="consult-title" className="consult__title">
            {title} <span className="tone-mute">{topic}</span>
          </h2>
          <p className="consult__story">{story}</p>
        </div>
        <div className="consult__act" data-reveal>
          <div className="consult__who">
            <Avatar />
            <p>
              <strong>{consultation.name}</strong>
              <span>{consultation.qualifications.join(" · ")}</span>
            </p>
          </div>
          <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn--dark consult__cta">
            <MessageCircle size={19} aria-hidden="true" /> {consultation.cta}
          </a>
        </div>
      </div>
    </section>
  );
}
