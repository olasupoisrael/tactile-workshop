// src/app/privacy/page.tsx
// Plain-language privacy policy. Google sign-in needs a public privacy page to publish the app.
import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/nav/AppShell";
import { APP_NAME, PRIVACY_CONTACT_EMAIL } from "@/config/brand";

export const metadata: Metadata = {
  title: `Privacy Policy — ${APP_NAME}`,
  description: `What ${APP_NAME} stores, why, and how to delete it.`,
  alternates: { canonical: "/privacy" },
};

const UPDATED = "8 December 2026";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="font-display font-black text-lg">{title}</h2>
      <div className="flex flex-col gap-2 text-sm leading-relaxed text-ink/85">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <AppShell>
      <article className="mx-auto max-w-3xl w-full px-4 sm:px-6 py-6 sm:py-9 flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-2xl sm:text-3xl">Privacy Policy</h1>
          <p className="text-xs font-bold text-ink/65">Last updated {UPDATED}</p>
        </header>

        <p className="text-sm leading-relaxed text-ink/85">
          {APP_NAME} is a maths practice app for pupils, parents and teachers. You can use it
          without an account. Everything you do stays on your own device unless you choose to
          create an account, join a classroom or Study Pod, or send feedback.
        </p>

        <Section title="Without an account">
          <p>
            Your progress, avatar, learner names and settings are saved only in your browser on
            this device. We can&apos;t see them.
          </p>
        </Section>

        <Section title="With an account">
          <p>
            If you create an account, we store your email address and a copy of your progress,
            learner profiles, avatar and app settings, so you can carry on from another phone or
            computer. Your password is handled by our sign-in provider and we never see it.
          </p>
          <p>
            If you choose <strong>Continue with Google</strong>, Google tells us only your email
            address and basic profile (name and picture). We use the email to identify your
            account. We don&apos;t get your Google password, contacts, files or anything else.
          </p>
          <p>
            If you sign up with email, we send a one-time code to prove the address is yours. We
            don&apos;t send marketing emails.
          </p>
        </Section>

        <Section title="Classrooms and Study Pods">
          <p>
            When a pupil hands in homework or a Study Pod challenge, we store the nickname they
            typed, their score, and which topics they found hard, so the teacher or group can see
            results. Teacher PINs are stored only in scrambled (hashed) form.
          </p>
        </Section>

        <Section title="Feedback">
          <p>
            Feedback sent from Settings → Send Feedback is anonymous. We store the rating,
            comment, class and page. Phone numbers and email addresses typed into the comment are
            removed before it is saved.
          </p>
        </Section>

        <Section title="Usage statistics">
          <p>
            We use Vercel Analytics and Speed Insights to count page visits and measure how fast
            pages load. They don&apos;t use cookies and don&apos;t identify you.
          </p>
        </Section>

        <Section title="Who stores the data">
          <p>
            Accounts, classrooms, Study Pods and feedback are stored with Supabase. The website is
            hosted by Vercel. Sign-up codes are sent by email. We don&apos;t sell your data or show
            ads, and we share it with nobody else unless the law requires it.
          </p>
        </Section>

        <Section title="Children">
          <p>
            Many {APP_NAME} users are children. An account is optional, and a parent or teacher
            can create one for a child. We collect only what the app needs to save progress.
          </p>
        </Section>

        <Section title="Deleting your data">
          <p>
            Clearing your browser data removes everything saved on that device. Signing out
            leaves your cloud copy in place. To delete your account and everything saved with it,
            {PRIVACY_CONTACT_EMAIL ? (
              <>
                {" "}email{" "}
                <a
                  href={`mailto:${PRIVACY_CONTACT_EMAIL}?subject=Delete%20my%20SabiMaths%20account`}
                  className="font-extrabold text-adire hover:underline break-all"
                >
                  {PRIVACY_CONTACT_EMAIL}
                </a>{" "}
                from the address you signed up with, and we&apos;ll remove it within 30 days.
              </>
            ) : (
              <> contact the {APP_NAME} team and we&apos;ll remove it within 30 days.</>
            )}
          </p>
        </Section>

        <p className="text-sm">
          <Link href="/" className="font-extrabold text-adire hover:underline">
            Back to {APP_NAME}
          </Link>
        </p>
      </article>
    </AppShell>
  );
}
