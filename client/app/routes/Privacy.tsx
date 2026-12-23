import LegalPage, { type LegalSection } from "./legal/LegalPage"

const privacySections: LegalSection[] = [
  {
    id: "overview",
    title: "1. Overview",
    paragraphs: [
      "This Privacy Policy explains how Plunt collects, uses, shares, and protects personal information when you use our website, applications, and related services.",
      "By using Plunt, you acknowledge the practices described in this policy. If you do not agree with this policy, please do not use the service.",
    ],
  },
  {
    id: "information-we-collect",
    title: "2. Information we collect",
    paragraphs: [
      "We collect information you provide directly, information generated when you use Plunt, and information received from third parties.",
    ],
    bullets: [
      "Account information such as your name, username, email address, password, and profile details.",
      "Content you create or share, including posts, messages, attachments, reactions, and reports.",
      "Usage information such as pages viewed, features used, interactions, and approximate activity times.",
      "Device and technical information such as IP address, browser type, operating system, and device identifiers.",
      "Communications you send to us, including support requests and feedback.",
    ],
  },
  {
    id: "how-we-use-information",
    title: "3. How we use information",
    paragraphs: [
      "We use personal information to operate, maintain, and improve Plunt, and to keep the service safe for our community.",
    ],
    bullets: [
      "Create and manage your account and provide the features you request.",
      "Personalize your experience and show relevant content.",
      "Detect, prevent, and respond to abuse, fraud, and security incidents.",
      "Send service updates, security notices, and responses to your requests.",
      "Analyze usage and improve the performance and reliability of the service.",
      "Comply with legal obligations and enforce our Terms of Service.",
    ],
  },
  {
    id: "legal-bases",
    title: "4. Legal bases for processing",
    paragraphs: [
      "Where required by law, we process personal information on the following legal bases: performance of a contract with you, our legitimate interests in operating and protecting Plunt, your consent, and compliance with legal obligations.",
      "You may withdraw consent where processing is based on consent, but this will not affect processing that occurred before withdrawal.",
    ],
  },
  {
    id: "cookies",
    title: "5. Cookies and similar technologies",
    paragraphs: [
      "We use cookies and similar technologies to keep you signed in, remember your preferences, understand how the service is used, and improve security. You can control cookies through your browser settings and, where available, through our cookie settings.",
      "Disabling certain cookies may affect the availability or functionality of some features.",
    ],
  },
  {
    id: "sharing",
    title: "6. How we share information",
    paragraphs: [
      "We do not sell your personal information. We may share information in the following circumstances:",
    ],
    bullets: [
      "With service providers that help us host, operate, secure, and support Plunt.",
      "With other users when you choose to share content publicly or through messages.",
      "When required by law, legal process, or to protect the rights and safety of Plunt or others.",
      "In connection with a merger, acquisition, financing, or sale of assets, subject to appropriate safeguards.",
      "With your consent or at your direction.",
    ],
  },
  {
    id: "retention",
    title: "7. Data retention",
    paragraphs: [
      "We retain personal information for as long as needed to provide the service, comply with legal obligations, resolve disputes, enforce agreements, and protect the safety of our users. Retention periods vary depending on the type of information and why it is processed.",
      "When information is no longer needed, we delete it or de-identify it in accordance with our internal retention practices.",
    ],
  },
  {
    id: "security",
    title: "8. Security",
    paragraphs: [
      "We use administrative, technical, and organizational safeguards designed to protect personal information against unauthorized access, loss, misuse, and alteration. These measures include access controls, encryption where appropriate, and monitoring for suspicious activity.",
      "No method of transmission or storage is completely secure. You are responsible for keeping your account credentials confidential and for notifying us if you suspect unauthorized access.",
    ],
  },
  {
    id: "your-rights",
    title: "9. Your rights and choices",
    paragraphs: [
      "Depending on where you live, you may have rights to access, correct, delete, export, or restrict the processing of your personal information. You may also object to certain processing or withdraw consent.",
      "You can update some information directly in your account settings. To exercise other rights, contact us at privacy@plunt.app. We may need to verify your identity before responding.",
    ],
  },
  {
    id: "children",
    title: "10. Children's privacy",
    paragraphs: [
      "Plunt is not intended for children under 13, or under the minimum age required in their country. We do not knowingly collect personal information from children below that age. If we learn that we have collected such information, we will take reasonable steps to delete it.",
      "If you believe a child has provided us with personal information, contact us at privacy@plunt.app.",
    ],
  },
  {
    id: "transfers",
    title: "11. International transfers",
    paragraphs: [
      "Plunt may process and store information in countries other than the one where you live. When we transfer personal information across borders, we use appropriate safeguards required by applicable law.",
    ],
  },
  {
    id: "changes",
    title: "12. Changes to this policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time. If we make material changes, we will provide reasonable notice through the service or by other appropriate means. The updated policy will take effect on the date stated at the top of this page.",
    ],
  },
  {
    id: "contact",
    title: "13. Contact us",
    paragraphs: [
      "If you have questions or concerns about this Privacy Policy or our data practices, contact us at privacy@plunt.app. This is a mock Privacy Policy created for demonstration purposes and is not legal advice.",
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="This policy describes the information Plunt collects, how we use it, and the choices available to you."
      lastUpdated="November 25, 2026"
      sections={privacySections}
      contactEmail="privacy@plunt.app"
    />
  )
}
