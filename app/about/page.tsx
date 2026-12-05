import { BackButton } from "@/components/back-button";

export default function AboutPage() {
  return (
    <main className="content info-page">
      <BackButton fallback="/settings" />
      <h1>About Purity</h1>
      <section className="card">
        <p>
          Purity is a private, faith-centered companion for people choosing to
          stop using pornography and guard their eyes. It offers small daily
          steps, reflection, and practical ways to change routines.
        </p>
        <p className="soft">
          The app is a self-help tool, not medical care, therapy, or a religious
          ruling. You can use the free core without an account.
        </p>
      </section>
      <section className="card">
        <h2>Small steps that make change easier</h2>
        <ul className="info-list">
          <li>
            <strong>Pause and ride out an urge.</strong> Name what is happening,
            slow your breathing, change rooms, and give yourself time before
            choosing what to do next.
          </li>
          <li>
            <strong>Notice your patterns.</strong> Optional trigger notes can
            help you spot situations such as being tired, alone, stressed, or
            using a phone in bed.
          </li>
          <li>
            <strong>Make the next choice easier.</strong> Add friction with
            device filters, keep your phone out of the bedroom, and decide in
            advance who you can contact for support.
          </li>
          <li>
            <strong>Begin again without shame.</strong> A slip does not erase
            the effort you have made. Review what led up to it, choose one
            helpful next action, and continue.
          </li>
        </ul>
      </section>
      <section className="card">
        <h2>Religious content</h2>
        <p>
          Teachings are shown with their references and are subject to review.
          Please consult a trusted scholar for religious guidance.
        </p>
      </section>
      <section className="card">
        <h2>Need more support?</h2>
        <p>
          If this is causing serious distress or feels difficult to manage
          alone, consider speaking with a qualified mental-health professional
          or a trusted person you feel safe with.
        </p>
        <a className="text-link" href="mailto:hello@purity.app">
          Contact the Purity team
        </a>
      </section>
    </main>
  );
}
