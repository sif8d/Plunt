import LegalPage, { type LegalSection } from "./legal/LegalPage"

const termsSections: LegalSection[] = [
  {
    id: "acceptance",
    title: "1. Acceptance of these terms",
    paragraphs: [
      "These Terms of Service govern your access to and use of Plunt, including our website, applications, and related services. By creating an account or using Plunt, you agree to these terms.",
      "If you do not agree with these terms, you should not access or use the service. If you use Plunt on behalf of an organization, you confirm that you have authority to bind that organization to these terms.",
    ],
  },
  {
    id: "eligibility",
    title: "2. Eligibility and accounts",
    paragraphs: [
      "You must be at least 13 years old, or the minimum age required in your country, to use Plunt. If you are under the age of majority where you live, you may use Plunt only with the involvement of a parent or guardian.",
      "You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. Notify us promptly if you believe your account has been accessed without authorization.",
    ],
    bullets: [
      "Provide accurate and complete account information.",
      "Do not impersonate another person or organization.",
      "Do not create accounts to evade suspension or enforcement action.",
    ],
  },
  {
    id: "your-content",
    title: "3. Your content",
    paragraphs: [
      "You retain ownership of the content you create and share on Plunt, including posts, messages, images, audio, and profile information. You grant us a limited, worldwide, non-exclusive license to host, store, reproduce, display, and distribute your content as necessary to operate and improve the service.",
      "You are responsible for ensuring that you have the rights required to share your content. We may remove content that violates these terms, applicable law, or the rights of others.",
    ],
  },
  {
    id: "acceptable-use",
    title: "4. Acceptable use",
    paragraphs: [
      "Plunt is intended to be a safe and respectful community. You agree not to use the service in ways that harm other people, compromise the platform, or violate the law.",
    ],
    bullets: [
      "Do not post illegal, fraudulent, or misleading content.",
      "Do not harass, threaten, stalk, or intimidate others.",
      "Do not promote hate, violence, or discrimination.",
      "Do not upload malware or attempt to disrupt the service.",
      "Do not scrape, access, or collect data through unauthorized automated means.",
      "Do not share another person's private information without permission.",
    ],
  },
  {
    id: "intellectual-property",
    title: "5. Intellectual property",
    paragraphs: [
      "The Plunt name, logo, interface, software, and other materials we provide are owned by Plunt or its licensors and are protected by intellectual property laws. These terms do not grant you any right to use our trademarks or branding without prior written permission.",
      "If you send us feedback or suggestions, you grant us permission to use that feedback without restriction or compensation.",
    ],
  },
  {
    id: "third-party-services",
    title: "6. Third-party services",
    paragraphs: [
      "Plunt may contain links to third-party websites, integrations, or services. We do not control and are not responsible for the content, policies, or practices of those third parties. Your use of a third-party service is governed by that service's own terms and privacy policy.",
    ],
  },
  {
    id: "termination",
    title: "7. Suspension and termination",
    paragraphs: [
      "You may stop using Plunt at any time and may request deletion of your account. We may suspend or terminate your access if you violate these terms, if required by law, or if we believe your use creates risk for Plunt or other users.",
      "Some provisions of these terms, including ownership, disclaimers, and limitations of liability, will continue to apply after your account is closed.",
    ],
  },
  {
    id: "disclaimers",
    title: "8. Disclaimers",
    paragraphs: [
      'Plunt is provided on an "as is" and "as available" basis. To the fullest extent permitted by law, we disclaim all warranties, whether express, implied, or statutory, including warranties of merchantability, fitness for a particular purpose, and non-infringement.',
      "We do not guarantee that the service will be uninterrupted, secure, or error-free, or that any content will be accurate or reliable.",
    ],
  },
  {
    id: "liability",
    title: "9. Limitation of liability",
    paragraphs: [
      "To the fullest extent permitted by law, Plunt will not be liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss of data, profits, revenue, or goodwill arising from your use of or inability to use the service.",
      "Our total liability for any claim arising out of or relating to these terms or the service will not exceed the greater of the amount you paid us in the twelve months before the claim or one hundred US dollars.",
    ],
  },
  {
    id: "changes",
    title: "10. Changes to these terms",
    paragraphs: [
      "We may update these terms from time to time. If we make material changes, we will provide reasonable notice through the service or by other appropriate means. The updated terms will take effect on the date stated at the top of this page.",
      "By continuing to use Plunt after the updated terms take effect, you agree to the revised terms.",
    ],
  },
  {
    id: "contact",
    title: "11. Contact us",
    paragraphs: [
      "If you have questions about these terms, contact us at legal@plunt.app. This is a mock Terms of Service created for demonstration purposes and is not legal advice.",
    ],
  },
]

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      description="These terms explain the rules for using Plunt, what you can expect from us, and the responsibilities that come with your account."
      lastUpdated="November 25, 2026"
      sections={termsSections}
      contactEmail="legal@plunt.app"
    />
  )
}
