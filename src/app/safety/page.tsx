import type { Metadata } from 'next';
import Link from 'next/link';
import BackLink from '../../components/BackLink';
import SafetyContact from './SafetyContact';

export const metadata: Metadata = {
  title: 'Child Safety — Bible Study Coach',
  description:
    'How Bible Study Coach keeps kids and families safe: no accounts, no messaging between users, no personal information needed for reading or quizzes, scripture-sourced content, and a Family Mode for parents.',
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

export default function SafetyPage() {
  return (
    <div className="btc-root" style={{ backgroundColor: 'var(--btc-elevated)' }}>
      <main className="btc-card">
        <BackLink />
        <h1 style={{ fontSize: 'var(--btc-heading-xl)', marginBottom: 4 }}>
          🔒 Child Safety
        </h1>
        <p style={{ ...textStyle, color: 'var(--btc-text-muted)' }}>
          Bible Study Coach — for parents, teachers, and church leaders
        </p>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>The short version</h2>
          <p style={textStyle}>
            Bible Study Coach has no accounts, no chat, no messaging, and no
            social features, so other users cannot message a child through the
            app. Reading, listening, and quizzes need no personal information.
            The one exception is the optional contact form on this page of our
            website (the apps link to it): whatever is typed into it, a
            free-text message and, if entered, an email address, is sent to us.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Can anyone contact my child?</h2>
          <p style={textStyle}>
            <strong>Not other users.</strong> There is no messaging, chat,
            comments, or friend lists between users. Family Night multiplayer is
            pass-and-play on one device in the same room — nothing is shared
            online. The contact form on our website sends a message to us,
            not to other users; if an email address is included, we can reply to it. The
            iPhone and Android apps don&apos;t include the form; they link to
            this page on the website instead.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>What information is collected?</h2>
          <ul style={listStyle}>
            <li>No accounts or sign-in</li>
            <li>No real names — the optional display name stays on the device</li>
            <li>No age, location, contacts, photos, or advertising identifiers</li>
            <li>Progress, streaks, and scores are stored on your device (versions 1.2.6 and earlier of the iPhone app also sent quiz results; see below)</li>
          </ul>
          <p style={textStyle}>
            Versions 1.2.6 and earlier of the iPhone app sent quiz results
            (the questions, answers chosen, and scores, with no name) unless
            &ldquo;Anonymous analytics&rdquo; was turned off in Settings (it was
            on by default), and never while Family Mode was on. Since a server
            update deployed on November 28, 2026 (UTC), our server refuses
            those results, and version 1.2.7, when released, will not send
            them. The website version deployed on September 6, 2026, and every
            version since, does not send quiz results. Otherwise, data
            leaves the device only to fetch Scripture from our servers, to load the website
            home page&apos;s Webeuseful portfolio total (downloads and visits
            across our apps; the website only, not the iPhone or Android
            apps), when someone uses the website&apos;s contact form, when Pro
            is bought on the website, or when Pro is bought in the iPhone app
            (Apple handles that purchase). Each of these requests also carries standard
            technical information that any web server receives, such as the
            device&apos;s IP address. The website&apos;s contact form sends your
            message, the email address you enter (optional), and a label saying
            it came from this page to our server at dashboard.webeuseful.com,
            whose code stores them with the time and your IP address. See the{' '}
            <Link href="/privacy">full privacy policy</Link> for details.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Content safety</h2>
          <p style={textStyle}>
            All Bible content is sourced directly from scripture. Quiz questions
            are written in advance, reviewed, and shipped with the app — nothing
            is generated live while your child plays, and there is no chat-style
            AI in the app.
          </p>
          <p style={textStyle}>
            Questions avoid speculative or denomination-specific claims and stick
            to what is clear from the biblical text. The Coach character only
            encourages — never shames, pressures, or guilts.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Family Mode</h2>
          <p style={textStyle}>
            Parents and teachers can turn on <strong>Family Mode</strong> in
            Settings. It shows a visible &ldquo;Family Mode — Child Safe&rdquo;
            banner, and turning it off in Settings asks for the 4-digit parent
            PIN chosen when enabling it. The PIN is a simple lock against casual
            changes, not strong security: it is stored on the device in a form
            that someone with access to the app&apos;s data could work out, and
            deleting the app also turns Family Mode off.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Who receives data?</h2>
          <p style={textStyle}>
            The app shows no ads and contains no advertising code or
            advertising identifiers. Some data is sent to service
            providers: our website&apos;s hosting provider (Vercel),
            which receives every request to the website, such as loading a
            page, fetching Scripture (including from the iPhone app), or
            starting a website purchase, along with the standard request
            information described above; our
            dashboard server for website contact-form messages and the
            website&apos;s portfolio total, which, depending on its setup, may
            alert us about new messages by push notification or by email
            through Resend;
            Stripe for purchases on the website; Apple for purchases in the
            iPhone app; and, for quiz results sent by versions 1.2.6 and
            earlier of the iPhone app while our server was connected to it,
            Langfuse, an analytics service. The{' '}
            <Link href="/privacy">privacy policy</Link> lists what each one
            receives.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>For churches and classrooms</h2>
          <p style={textStyle}>
            Some things to know before recommending the app to your congregation
            or class: it works without accounts, its reading and quiz features
            need no personal information, and it works offline once loaded.
            Teachers can enable Family Mode on shared devices before handing
            them out.
          </p>
        </section>

        <section style={sectionStyle}>
          <h2 style={headingStyle}>Questions?</h2>
          <SafetyContact textStyle={textStyle} />
        </section>
      </main>
    </div>
  );
}
