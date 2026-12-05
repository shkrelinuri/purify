export default function ProtectPage() {
  return (
    <main className="content">
      <h1>Protect</h1>
      <section className="card">
        <p className="eyebrow">iPhone</p>
        <p>
          Settings → Screen Time → Content &amp; Privacy Restrictions → Content
          Restrictions → Web Content → Limit Adult Websites.
        </p>
        <p className="soft small">
          Give the Screen Time passcode to someone you trust.
        </p>
      </section>
      <section className="card">
        <p className="eyebrow">Android</p>
        <p>Settings → Private DNS → hostname:</p>
        <code>family-filter-dns.cleanbrowsing.org</code>
      </section>
      <section className="card">
        <p className="eyebrow">Computer or router</p>
        <p>Use CleanBrowsing Family DNS:</p>
        <code>185.228.168.168</code>
        <br />
        <code>185.228.169.168</code>
      </section>
      <section className="card">
        <p className="eyebrow">Install Purity</p>
        <p>
          <strong>iPhone:</strong> Safari → Share → Add to Home Screen.
        </p>
        <p>
          <strong>Android:</strong> Chrome menu → Add to Home screen.
        </p>
        <p className="soft small">
          Installing on iPhone is needed for notifications.
        </p>
      </section>
      <p className="soft small">
        Real in-app blocking will come in the future native app.
      </p>
    </main>
  );
}
