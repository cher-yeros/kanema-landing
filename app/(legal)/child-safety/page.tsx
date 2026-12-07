import type { Metadata } from "next";
import Link from "next/link";

import { LegalPageShell } from "@/components/legal/LegalPageShell";
import { LEGAL_EFFECTIVE_DATE, LEGAL_OPERATOR } from "@/lib/legal-meta";
import { absoluteSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Child Safety Standards — Canma",
  description:
    "Canma’s published standards against child sexual abuse and exploitation (CSAE), including CSAM handling and reporting.",
  alternates: { canonical: absoluteSiteUrl("/child-safety") },
};

export default function ChildSafetyStandardsPage() {
  return (
    <LegalPageShell
      currentPath="/child-safety"
      title="Child Safety Standards"
      intro={`These Child Safety Standards explain how ${LEGAL_OPERATOR.entity} (“Canma”, “we”, “us”) prohibits child sexual abuse and exploitation (CSAE), including child sexual abuse material (CSAM), on the Canma website and mobile apps available on Google Play and elsewhere.`}
      lastUpdated={LEGAL_EFFECTIVE_DATE}
    >
      <div className="content-section">
        <h2>1. Scope</h2>
        <p>
          Canma is a social community platform for Ethiopian visual
          storytellers—filmmakers, photographers, editors, and related creators.
          These standards apply to all Canma Services, including profiles,
          forums, marketplace, jobs, events, channels, learning content,
          messaging, and media uploads.
        </p>
        <p>
          Canma is intended for professional creative networking. Regardless of
          target audience age settings, CSAE and CSAM are strictly prohibited.
        </p>
      </div>

      <div className="content-section">
        <h2>2. Prohibited CSAE and CSAM</h2>
        <p>Users must not create, upload, share, request, solicit, or promote:</p>
        <ul>
          <li>
            Child sexual abuse material (CSAM), including photos, videos, or
            computer-generated imagery depicting minors in sexual or sexually
            exploitative contexts
          </li>
          <li>
            Child sexual abuse and exploitation (CSAE), including grooming,
            sexual solicitation of minors, sextortion, trafficking of children
            for sex, or other sexual exploitation of children
          </li>
          <li>
            Sexualization of minors, including fictional depictions presented as
            children in sexual contexts
          </li>
          <li>
            Links, instructions, or marketplaces intended to distribute CSAM or
            facilitate CSAE
          </li>
        </ul>
        <p>
          These prohibitions also appear in our{" "}
          <Link href="/community-guidelines">Community Guidelines</Link> and{" "}
          <Link href="/terms">Terms of Use</Link>.
        </p>
      </div>

      <div className="content-section">
        <h2>3. How to report child safety concerns</h2>
        <p>If you encounter CSAE, CSAM, or related child safety concerns:</p>
        <ul>
          <li>
            <strong>In the Canma app:</strong> use the in-app Report action on
            the relevant content (forum, marketplace, jobs, and similar surfaces)
            and select an appropriate reason, or contact support from within the
            app where available
          </li>
          <li>
            <strong>By email:</strong>{" "}
            <a href={`mailto:${LEGAL_OPERATOR.supportEmail}?subject=Child%20safety%20report%20-%20Canma`}>
              {LEGAL_OPERATOR.supportEmail}
            </a>{" "}
            with the subject line “Child safety report - Canma”, including links,
            usernames, screenshots, and any other evidence you can safely share
          </li>
        </ul>
        <p>
          Do not redistribute suspected CSAM when reporting. Provide pointers
          (URLs, content IDs, account names) so our team can locate and review
          it.
        </p>
      </div>

      <div className="content-section">
        <h2>4. How Canma responds</h2>
        <p>When we obtain actual knowledge of CSAM or confirmed CSAE:</p>
        <ul>
          <li>We remove the content as quickly as practicable</li>
          <li>
            We may suspend or permanently ban the responsible account(s)
          </li>
          <li>
            We preserve relevant records as needed for investigation and legal
            compliance
          </li>
          <li>
            We report confirmed CSAM to the appropriate regional or national
            authority (for example, NCMEC where applicable, or the competent
            authority in Ethiopia / the relevant jurisdiction)
          </li>
          <li>
            We cooperate with lawful requests from authorities consistent with
            our <Link href="/privacy">Privacy Policy</Link> and applicable law
          </li>
        </ul>
      </div>

      <div className="content-section">
        <h2>5. Compliance with child safety laws</h2>
        <p>
          Canma complies with applicable child safety laws and regulations
          relevant to our Services, including obligations to prohibit CSAE/CSAM,
          act on actual knowledge of CSAM, and report confirmed CSAM to the
          appropriate authorities.
        </p>
      </div>

      <div className="content-section">
        <h2>6. Designated child safety contact</h2>
        <p>
          Google Play and other parties may contact Canma’s designated child
          safety point of contact about CSAE/CSAM found in the Canma app or on
          the Canma platform:
        </p>
        <ul>
          <li>
            Email:{" "}
            <a href={`mailto:${LEGAL_OPERATOR.supportEmail}`}>
              {LEGAL_OPERATOR.supportEmail}
            </a>
          </li>
          <li>Operator: {LEGAL_OPERATOR.entity}</li>
          <li>Location: {LEGAL_OPERATOR.location}</li>
        </ul>
        <p>
          This contact is positioned to discuss Canma’s enforcement and review
          procedures and to take action when required.
        </p>
      </div>

      <div className="privacy-contact">
        <h2>7. Related policies</h2>
        <div className="contact-details">
          <p>
            <Link href="/community-guidelines">Community Guidelines</Link>
            {" · "}
            <Link href="/terms">Terms of Use</Link>
            {" · "}
            <Link href="/privacy">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </LegalPageShell>
  );
}
