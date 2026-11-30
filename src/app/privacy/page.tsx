import type { Metadata } from 'next';
import Link from 'next/link';
import BackLink from '../../components/BackLink';

export const metadata: Metadata = {
  title: 'Privacy Policy — Bible Study Coach',
  description:
    'How Bible Study Coach handles your data: your progress stays on your device, there are no accounts, and this page lists what is sent and when.',
};

const sectionStyle = { marginTop: 28 } as const;
const headingStyle = {
  fontSize: 'var(--btc-heading-md)',
  color: 'var(--btc-text-main)',
  marginBottom: 8,
} as const;
const textStyle = {
  color: 'var(--btc-text-main)',
  fontSize: 'var(--btc-body-size)',
  lineHeight: 1.6,
  margin: '0 0 10px',
} as const;
const listStyle = {
  color: 'var(--btc-text-main)',
  fontSize: 'var(--btc-body-size)',
  lineHeight: 1.6,
  margin: '0 0 10px',
  paddingLeft: 22,
} as const;

export default function PrivacyPage() {
  return (
    <div className="btc-root" style={{ backgroundColor: 'var(--btc-elevated)' }}>
      <main className="btc-card">
        <BackLink />
        <h1 style={{ fontSize: 'var(--btc-heading-xl)', marginBottom: 4 }}>
          Privacy Policy
        </h1>
        <p style={{ ...textStyle, color: 'var(--btc-text-muted)' }}>
          {/* Finalized by the owner 2026-11-30: controller Webeuseful (Allen Rogers); contact-form messages kept until deletion is requested. */}
          Bible Study Coach · Effective November 30, 2026
        </p>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Who we are</h2>
          <p style={textStyle}>
            Bible Study Coach is made by Webeuseful, owned and run by Allen
            Rogers. Webeuseful is responsible for the personal information
            described on this page. You can reach us at the address under
            Contact below.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>The short version</h2>
          <p style={textStyle}>
            Bible Study Coach is designed to work without knowing who you are.
            There are no accounts, no sign-in, and no ads. Your name and streaks
            stay on your device, and so do your scores, except for the quiz
            results described under Quiz analytics. Data leaves your device when you
            fetch Scripture from our servers, load the website home page&apos;s
            portfolio total, send a message through the contact form on our
            website, or buy Pro. Versions 1.2.6 and earlier of the iPhone app
            also sent quiz results. Each is described below. We do not sell
            your personal information or use it for advertising.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>What stays on your device</h2>
          <p style={textStyle}>
            The app stores your progress locally so it can encourage you along
            the way:
          </p>
          <ul style={listStyle}>
            <li>The display name you optionally enter (shown only to you)</li>
            <li>Reading streaks, best scores, and lifetime totals</li>
            <li>Questions you missed, so you can practice them again</li>
            <li>Daily reading and challenge completion dates</li>
            <li>App settings (reader voice, speed, and preferences)</li>
            <li>Whether you have unlocked Pro</li>
            <li>
              Your Family Mode PIN, if you set one. It is stored in a scrambled
              form, but that form is not strong protection: anyone with access
              to the app&apos;s stored data could work out a 4-digit PIN.
            </li>
          </ul>
          <p style={textStyle}>
            None of this is transmitted to us or anyone else, except the quiz
            results that versions 1.2.6 and earlier of the iPhone app sent (see
            Quiz analytics below). Deleting the app
            (or clearing your browser data on the web) removes it from your device permanently.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Quiz analytics</h2>
          <p style={textStyle}>
            <strong>Website.</strong> The website version deployed on September
            6, 2026, and every version since, does not send quiz results or use
            Vercel Web Analytics.
          </p>
          <p style={textStyle}>
            <strong>iPhone app, versions 1.2.6 and earlier.</strong> After a quiz,
            these versions sent a quiz report to our server unless
            &ldquo;Anonymous analytics&rdquo; was turned off in Settings (it was
            on by default). They did not send reports
            while Family Mode was on. A report contained a random code made for
            that quiz, the quiz title, the score, the time, and, for each
            question, the question and its ID, the answer chosen, the correct
            answer, whether it was right, the difficulty, and the Bible
            reference. It did not contain your display name. If a report could
            not be sent, the app saved it on the device and tried again later.
            Whenever our server was connected to Langfuse, a third-party
            analytics service, it passed the reports it received to Langfuse.
            It did not pass on your IP address.
          </p>
          <p style={textStyle}>
            <strong>Our server today.</strong> Since a server update deployed
            on November 28, 2026 (UTC), our server refuses quiz reports from
            every version and does not pass them to Langfuse.
          </p>
          <p style={textStyle}>
            <strong>iPhone app, version 1.2.7 (when released).</strong> Version
            1.2.7 will not send quiz results. When it opens, it will
            delete, without sending, any reports that an earlier version saved
            on the device.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>What the app doesn&apos;t ask for</h2>
          <ul style={listStyle}>
            <li>No accounts or passwords</li>
            <li>No email address in the app; the optional contact form on our website is described below</li>
            <li>No advertising identifiers, and no advertising code in the app</li>
            <li>No access to your location, contacts, photos, or files</li>
          </ul>
          <p style={textStyle}>
            Data that is sent to service providers is described on this
            page.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Contact form</h2>
          <p style={textStyle}>
            The contact form is on the Child Safety page of our website
            (biblestudy.webeuseful.com). The iPhone and Android apps don&apos;t
            include the form; they link to that page on our website. If you send
            a message through the form, your browser sends your message, the
            email address you enter (optional), and a label saying it came from
            this page to our server at dashboard.webeuseful.com. Like any web
            server, it also receives standard request information such as your
            IP address.
          </p>
          <p style={textStyle}>
            Our server&apos;s code stores your message, your email address if you gave one,
            the label, the time it arrived, and your IP address. It keeps them
            in private storage with Vercel, our hosting provider. We keep
            messages until you ask us to delete them; the code does not delete
            them automatically. Depending on how the server
            is set up, it may also alert us when a message arrives: by push
            notification, which includes the start of your message, or by
            email through Resend, an email service, which includes your message
            and email address. This lets us read your message;
            if you include an email address, we can reply. Please don&apos;t
            include anyone else&apos;s personal information.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Buying Pro</h2>
          <p style={textStyle}>
            In the iPhone app, purchases are handled by Apple. We do not
            receive your payment details or Apple ID; the app only stores on
            your device that Pro is unlocked.
          </p>
          <p style={textStyle}>
            On the website, checkout is handled by{' '}
            <a href="https://stripe.com/privacy">Stripe</a>, which collects your
            email address and payment details. Your email address is kept with
            the purchase record in our Stripe account; we never see your card
            number. We do not currently send emails after a purchase.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Daily reminder</h2>
          <p style={textStyle}>
            If you turn on the optional daily reminder, the notification is
            scheduled entirely on your device. There are no push notifications
            and no remote messaging service involved.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Service providers</h2>
          <p style={textStyle}>
            Scripture passages and daily readings are fetched from our own
            server, hosted on <a href="https://vercel.com">Vercel</a>. Like any
            web server, it receives standard request information, such as IP
            addresses, when it delivers content. Our server code uses the IP
            address to count requests, to prevent abuse; it keeps that count
            in memory, not in a database. Vercel also records requests in logs
            that we can view, including the IP address, the browser or app
            type, and the address requested.
            {' '}On the website, the home page
            also loads a public total of downloads and visits across the
            Webeuseful portfolio of apps from dashboard.webeuseful.com, which
            sees the same standard request information. The iPhone and Android
            apps don&apos;t load it.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Children</h2>
          <p style={textStyle}>
            Bible Study Coach is made for all ages, including families
            playing together. The app has no accounts, and reading, listening,
            and quizzes need no personal information. The optional contact form
            on our website is different: it sends a free-text message and, if
            one is entered, an email address. Children should ask a parent
            before using the contact form or buying Pro.
            {' '}See our{' '}
            <Link href="/safety">Child Safety page</Link> for a plain-language guide
            for parents and teachers.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Deleting your data</h2>
          <p style={textStyle}>
            Local data: delete the app, or clear site data in your browser.
            For contact-form messages or web purchase records, email us at the
            address below.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Changes to this policy</h2>
          <p style={textStyle}>
            If we ever change how the app handles data, we will update this
            page and the effective date above before the change takes effect.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Contact</h2>
          <p style={textStyle}>
            Questions or concerns? Email{' '}
            <a href="mailto:allen@webeuseful.com">
              allen@webeuseful.com
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
