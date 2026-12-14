// src/app/privacy/page.tsx
// Plain-language privacy policy. Google sign-in needs a public privacy page to publish the app.
import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { APP_NAME, PRIVACY_CONTACT_EMAIL } from "@/config/brand";

export const metadata: Metadata = {
  title: `Privacy Policy — ${APP_NAME}`,
  description: `What ${APP_NAME} stores, why, and how to delete it.`,
  alternates: { canonical: "/privacy" },
};

const UPDATED = "14 December 2026";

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
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="sticky top-0 z-10 bg-surface/95 border-b-2 border-line">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <Link href="/" className="inline-flex items-center gap-2 font-display font-black text-lg">
            <BrandLogo size={30} variant="dark" />
            {APP_NAME}
          </Link>
          <Link
            href="/"
            data-testid="privacy-back"
            className="min-h-[40px] rounded-xl border-2 border-line border-b-4 border-b-line-strong bg-surface-soft px-3.5 inline-flex items-center font-display font-extrabold text-sm"
          >
            Back
          </Link>
        </div>
      </header>
      <article className="mx-auto max-w-3xl w-full px-4 sm:px-6 py-6 sm:py-9 flex flex-col gap-6">
        <header className="flex flex-col gap-1">
          <h1 className="font-display font-black text-2xl sm:text-3xl">Privacy Policy</h1>
          <p className="text-xs font-bold text-ink/65">Last updated {UPDATED}</p>
        </header>

        <p className="text-sm leading-relaxed text-ink/85">
          {APP_NAME} is a maths practice app. What you do stays on your device unless you create
          an account, join a classroom or Study Group, or send feedback.
        </p>

        <Section title="Without an account">
          <p>
            Progress, avatars, names and settings are saved only on this device. We can&apos;t see
            them.
          </p>
        </Section>

        <Section title="With an account">
          <p>
            We store your email and a copy of your progress, learners, avatar and settings so you
            can carry on from another phone. We never see your password.
          </p>
          <p>
            With <strong>Continue with Google</strong>, Google shares only your email, name and
            picture. With email sign-up, we send a one-time code. No marketing emails.
          </p>
        </Section>

        <Section title="Classrooms and Study Groups">
          <p>
            Homework and Study Group results store the nickname typed, the score and weak topics,
            so the teacher or group can see them. Teacher PINs are stored scrambled (hashed).
          </p>
        </Section>

        <Section title="Snap and solve">
          <p>
            When you snap a question, the part of the photo inside the box is sent to Google&apos;s
            Gemini AI to read it, and the question you check is sent again to work it out. We
            don&apos;t keep the photo or the question. We use Gemini&apos;s free service, so Google
            may keep what is sent and use it to improve its products. Photograph only the
            question: no faces, names or other personal details.
          </p>
        </Section>

        <Section title="Feedback">
          <p>
            Feedback from Settings is anonymous. Phone numbers and emails in a comment are removed
            before it is saved.
          </p>
        </Section>

        <Section title="Usage statistics">
          <p>
            We count page visits and which classes and chapters are picked, using Vercel Analytics
            and Simple Analytics. No cookies, no names or emails, nothing that identifies you.
          </p>
        </Section>

        <Section title="Who stores the data">
          <p>
            Data is stored with Supabase and the site is hosted by Vercel. Snapped questions are
            read by Google Gemini (see above). We don&apos;t sell data,
            show ads or share it with anyone unless the law requires it.
          </p>
        </Section>

        <Section title="Children">
          <p>
            Many users are children. An account is optional and a parent can create one. We
            collect only what is needed to save progress.
          </p>
        </Section>

        <Section title="Deleting your data">
          <p>
            Signed in? Open <strong>Settings → More settings → Delete account</strong>. We email you
            a code to confirm. Your account and everything saved to it are deleted 30 days later.
            Sign in before then to keep it.
          </p>
          <p>
            Clearing your browser data removes what is saved on that device.
            {PRIVACY_CONTACT_EMAIL ? (
              <>
                {" "}Questions?{" "}
                <a
                  href={`mailto:${PRIVACY_CONTACT_EMAIL}`}
                  className="font-extrabold text-adire hover:underline break-all"
                >
                  {PRIVACY_CONTACT_EMAIL}
                </a>
              </>
            ) : null}
          </p>
        </Section>

      </article>
    </div>
  );
}
